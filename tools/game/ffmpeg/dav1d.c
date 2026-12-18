// Same ABI as reader.c. Input is our fixed-format 1080p24 IVF, little endian.
#include <dav1d/dav1d.h>
#include <stdlib.h>
#include <string.h>

#define API __declspec(dllexport)
typedef struct {
    Dav1dContext *decoder;
    Dav1dData packet;
    Dav1dPicture frame;
    const uint8_t *next;
    size_t left;
} Reader;

typedef struct {
    const uint8_t *y, *u, *v;
    int sy, su, sv;
} Planes;

static void borrowed(const uint8_t *buf, void *cookie) {
    // The manifest stream outlives the decoder.
}

API void film_close(Reader *r) {
    if (!r) return;
    dav1d_picture_unref(&r->frame);
    dav1d_data_unref(&r->packet);
    if (r->decoder) dav1d_close(&r->decoder);
    free(r);
}

API int film_open(const uint8_t *data, int size, Reader **out) {
    static const uint8_t header[] = {
        'D','K','I','F',0,0,32,0,'A','V','0','1',128,7,56,4,24,0,0,0,1,0,0,0
    };
    *out = NULL;
    if (size < 44 || memcmp(data,header,sizeof(header))) return -EINVAL;
    Reader *r = *out = calloc(1,sizeof(Reader));
    if (!r) return -ENOMEM;
    r->next = data + 32;
    r->left = size - 32;
    Dav1dSettings cfg;
    dav1d_default_settings(&cfg);
    cfg.n_threads = 1;
    cfg.max_frame_delay = 1;
    cfg.frame_size_limit = 1920*1080;
    return dav1d_open(&r->decoder,&cfg);
}

API int film_read(Reader *r, int index, Planes *out) {
    Dav1dPicture *f = &r->frame;
    dav1d_picture_unref(f);
    for (;;) {
        if (!r->packet.sz && r->left) {
            if (r->left < 12) return -EINVAL;
            uint32_t len;
            memcpy(&len,r->next,4);
            if (!len || len > r->left-12) return -EINVAL;
            int err = dav1d_data_wrap(&r->packet,r->next+12,len,borrowed,NULL);
            if (err < 0) return err;
            memcpy(&r->packet.m.timestamp,r->next+4,8);
            r->left -= len+12;
            r->next += len+12;
        }
        if (r->packet.sz) {
            int err = dav1d_send_data(r->decoder,&r->packet);
            if (err < 0 && err != DAV1D_ERR(EAGAIN)) return err;
        }
        int err = dav1d_get_picture(r->decoder,f);
        if (!err) break;
        if (err != DAV1D_ERR(EAGAIN) || !r->left || r->packet.sz) return err;
    }
    if (f->p.w!=1920 || f->p.h!=1080 || f->p.bpc!=8 ||
        f->p.layout!=DAV1D_PIXEL_LAYOUT_I420 || f->m.timestamp!=index) return -EINVAL;
    *out = (Planes){ f->data[0],f->data[1],f->data[2],(int)f->stride[0],(int)f->stride[1],(int)f->stride[1] };
    return 0;
}
