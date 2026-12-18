$ErrorActionPreference='Stop'
$root=(Resolve-Path "$PSScriptRoot/../../..").Path
$bin="$root/build/ffmpeg-a/llvm-mingw-20261215-ucrt-x86_64/bin"
$dst="$root/build/dav1d-b"
if((Get-FileHash "$dst/libdav1d.dll").Hash -ne '5469D6EF7BAF7426269A9483C24587B77BF6CB6A005F2BD98443A396F528E82B'){
    throw 'Expected pinned dav1d 1.5.4 x64 DLL'
}
& "$bin/llvm-dlltool.exe" -m i386:x86-64 -d "$PSScriptRoot/dav1d.def" -l "$dst/dav1d.lib"
if($LASTEXITCODE){throw 'Import library failed'}
& "$bin/clang.exe" -shared -s -O3 "-I$dst/dav1d-1.5.4/include" "$PSScriptRoot/dav1d.c" "$dst/dav1d.lib" -o "$dst/GPTRegentVideo.dll"
if($LASTEXITCODE){throw 'AV1 reader failed'}
