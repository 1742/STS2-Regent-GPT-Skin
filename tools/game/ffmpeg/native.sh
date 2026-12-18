#!/usr/bin/env bash
# Run from Git Bash with LLVM-MinGW, MSYS make and NASM (see README).
set -eu
root=$(cd "$(dirname "$0")/../../.." && pwd)
cd "$root/build/ffmpeg-a"
export PATH="$PWD/usr/bin:$PWD/llvm-mingw-20261215-ucrt-x86_64/bin:$PATH"
echo '4ac09a40b68b0d5328c195b264ed92021d821bfc26dfba80c3be25c47aec2e3a  ffmpeg-8.0.4.tar.xz' | sha256sum -c -
if [ ! -d ffmpeg-8.0.4 ]; then tar -xf ffmpeg-8.0.4.tar.xz; fi
cd ffmpeg-8.0.4
./configure --target-os=mingw32 --arch=x86_64 --cc=clang --ar=llvm-ar --ranlib=llvm-ranlib --nm=llvm-nm --strip=llvm-strip \
    --disable-everything --disable-autodetect --disable-programs --disable-doc --disable-network --disable-debug \
    --disable-avdevice --disable-avfilter --disable-swscale --disable-swresample --disable-iconv \
    --enable-decoder=h264 --enable-parser=h264 --enable-demuxer=mov --enable-w32threads --extra-cflags="-ffunction-sections -fdata-sections"
make -j8
clang -O3 -shared -s -Wl,--gc-sections -I. ../../../tools/game/ffmpeg/reader.c \
    libavformat/libavformat.a libavcodec/libavcodec.a libavutil/libavutil.a -lbcrypt -lole32 -luuid -luser32 -o ../GPTRegentVideo.dll
