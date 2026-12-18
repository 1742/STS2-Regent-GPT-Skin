#include <libavformat/avformat.h>
#include <libavcodec/avcodec.h>
#include <libavutil/mem.h>

#define API __declspec(dllexport)
typedef struct {
    const uint8_t *data;
    int size, pos, eof;
    AVFormatContext *format;
    AVIOContext *io;
    AVCodecContext *codec;
    AVPacket *packet;
    AVFrame *frame;
} Reader;

static int read_bytes(void *opaque, uint8_t *dst, int bytes) {
    Reader *r = opaque;
    bytes = FFMIN(bytes, r->size - r->pos);
    if (!bytes) return AVERROR_EOF;
    memcpy(dst, r->data + r->pos, bytes);
    r->pos += bytes;
    return bytes;
}

static int64_t seek_bytes(void *opaque, int64_t offset, int mode) {
    Reader *r = opaque;
    mode &= ~AVSEEK_FORCE;
    if (mode == AVSEEK_SIZE) return r->size;
    int base = mode == SEEK_SET ? 0 : mode == SEEK_CUR ? r->pos : mode == SEEK_END ? r->size : -1;
    if (base < 0 || offset < -base || offset > r->size - base) return AVERROR(EINVAL);
    return r->pos = base + (int)offset;
}

API void film_close(Reader *r) {
    if (!r) return;
    av_frame_free(&r->frame);
    av_packet_free(&r->packet);
    avcodec_free_context(&r->codec);
    avformat_close_input(&r->format);
    if (r->io) av_freep(&r->io->buffer);
    avio_context_free(&r->io);
    av_free(r);
}

// Input stays alive in the managed assembly until film_close. Only accept our
// single-track faststart MP4s. No network, filesystem protocols or stream probing.
API int film_open(const uint8_t *data, int size, Reader **out) {
    Reader *r = *out = av_mallocz(sizeof(Reader));
    if (!r) return AVERROR(ENOMEM);
    r->data = data;
    r->size = size;
    r->format = avformat_alloc_context();
    r->frame = av_frame_alloc();
    r->packet = av_packet_alloc();
    if (!r->format || !r->frame || !r->packet) return AVERROR(ENOMEM);
    uint8_t *buf = av_malloc(65536);
    if (!buf) return AVERROR(ENOMEM);
    r->io = avio_alloc_context(buf, 65536, 0, r, read_bytes, NULL, seek_bytes);
    if (!r->io) { av_free(buf); return AVERROR(ENOMEM); }
    r->format->pb = r->io;
    int err = avformat_open_input(&r->format, NULL, av_find_input_format("mov"), NULL);
    if (err < 0) return err;
    if (r->format->nb_streams != 1) return AVERROR_INVALIDDATA;
    AVCodecParameters *p = r->format->streams[0]->codecpar;
    if (p->codec_id != AV_CODEC_ID_H264 || p->width != 1920 || p->height != 1080)
        return AVERROR_INVALIDDATA;
    const AVCodec *decoder = avcodec_find_decoder(AV_CODEC_ID_H264);
    if (!decoder) return AVERROR_DECODER_NOT_FOUND;
    r->codec = avcodec_alloc_context3(decoder);
    if (!r->codec) return AVERROR(ENOMEM);
    if ((err = avcodec_parameters_to_context(r->codec, p)) < 0) return err;
    r->codec->thread_count = 1;
    return avcodec_open2(r->codec, decoder, NULL);
}

typedef struct {
    const uint8_t *y, *u, *v;
    int sy, su, sv;
} Planes;

// Borrow the decoder's planes until the next read, including delayed B frames.
API int film_read(Reader *r, int index, Planes *planes) {
    AVFrame *f = r->frame;
    int err;
    while ((err = avcodec_receive_frame(r->codec, f)) == AVERROR(EAGAIN)) {
        if (r->eof) return AVERROR_INVALIDDATA;
        err = av_read_frame(r->format, r->packet);
        if (err == AVERROR_EOF) r->eof = 1;
        else if (err < 0) return err;
        err = avcodec_send_packet(r->codec, r->eof ? NULL : r->packet);
        av_packet_unref(r->packet);
        if (err < 0) return err;
    }
    if (err < 0) return err;
    if (f->format != AV_PIX_FMT_YUV420P || f->width != 1920 || f->height != 1080 ||
        f->decode_error_flags || f->pts == AV_NOPTS_VALUE ||
        av_compare_ts(f->pts, r->format->streams[0]->time_base, index, (AVRational){1,24}))
        return AVERROR_INVALIDDATA;
    *planes = (Planes){f->data[0], f->data[1], f->data[2], f->linesize[0], f->linesize[1], f->linesize[2]};
    return 0;
}
