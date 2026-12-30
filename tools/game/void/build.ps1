param([string]$Game,[string]$Python,[switch]$Smoke,[switch]$ReuseSheets,
    [string]$RitsuLibRoot='F:/Steam/steamapps/workshop/content/2868840/3747602295')
$ErrorActionPreference='Stop'
$root=(Resolve-Path "$PSScriptRoot/../../..").Path
$out="$root/build/void-090"
$base="$root/build/compat086"
$archive="$base/GPTRegent-0.2.86.zip"
$art=if($Smoke){"$out/test"}else{"$out/art"}
Push-Location $root
try {
    if((Get-FileHash $archive).Hash -ne 'ec7d846aefe1a3e3461eddc2e719f9914a4e3995dc84e62be2d7d8cf0ce774cd'){throw 'Unexpected rollback ZIP'}
    node tools/game/void/bake.cjs "$out/assets"
    if($LASTEXITCODE){throw 'E2 export failed'}
    $ink=Get-Item "$out/plates/ink.bin" -ErrorAction SilentlyContinue
    $inputs=@(Get-Item "$PSScriptRoot/plates.cjs")+
        @(Get-ChildItem design/character/void-lord,assets/character/lord/void -Recurse -File -Include *.js,*.html)
    $updated=($inputs | Sort-Object LastWriteTimeUtc -Descending | Select-Object -First 1).LastWriteTimeUtc
    if((!$Smoke -and !$ReuseSheets) -or !$ink -or $updated -gt $ink.LastWriteTimeUtc){
        node tools/game/void/plates.cjs "$out/plates"
        if($LASTEXITCODE){throw 'Drawing export failed'}
    }
    $packed=Get-Item "$out/assets/ink.bin" -ErrorAction SilentlyContinue
    $raw=Get-Item "$out/plates/ink.bin"
    $codec=Get-Item "$PSScriptRoot/ink.cjs"
    $verify=@()
    if($packed -and $packed.LastWriteTimeUtc -ge $raw.LastWriteTimeUtc -and $packed.LastWriteTimeUtc -ge $codec.LastWriteTimeUtc){
        $verify=@('--verify')
    }
    node tools/game/void/ink.cjs $raw.FullName "$out/assets/ink.bin" @verify
    if($LASTEXITCODE){throw 'Drawing compression or pixel verification failed'}
    # Retain the exact installed cutscene contacts even after intermediate file deduplication.
    $media=New-Item -ItemType Directory -Force "$out/media"
    $zip=[IO.Compression.ZipFile]::OpenRead($archive)
    try{
        $dll=New-Object IO.MemoryStream
        $zip.GetEntry('GPTRegent/GPTRegent.dll').Open().CopyTo($dll)
        $assembly=[Reflection.Assembly]::Load($dll.ToArray())
        foreach($name in 'astra.bin','lord.bin'){
            $stream=$assembly.GetManifestResourceStream("GPTRegent.Execution.$name")
            $dst=[IO.File]::Create("$media/$name")
            try{$stream.CopyTo($dst)}finally{$dst.Dispose();$stream.Dispose()}
        }
        if($Smoke){
            $stage=New-Item -ItemType Directory -Force "$root/.godot/game-build/void-090/GPTRegent"
            foreach($file in 'astra.start.ogv','astra.loop.ogv','lord.start.ogv','lord.loop.ogv'){
                [IO.Compression.ZipFileExtensions]::ExtractToFile($zip.GetEntry("GPTRegent/$file"),"$stage/$file",$true)
            }
        }
    }finally{$zip.Dispose()}
    & $Python -B tools/game/void/astra.py $archive "$out/GPTRegent.pck"
    if($LASTEXITCODE){throw 'Astra PCK assembly failed'}
    if($Smoke){
        Copy-Item "$out/GPTRegent.pck" $stage
        Copy-Item src/GPTRegent/GPTRegent.json $stage
    }
    $properties=@(
        "-p:Smoke=$($Smoke.IsPresent)",'-p:Workshop=true','-p:LordMarquee=true','-p:GpuActors=true','-p:GpuFxCache=true',
        "-p:GameData=$Game/data_sts2_windows_x86_64","-p:RitsuLibRoot=$RitsuLibRoot",
        "-p:C1Bundle=$root/build/c1-local/c1.bin","-p:C1Rig=$root/build/c1-local/rig.json.gz",
        "-p:VoidBundle=$out/assets","-p:WorkshopMediaDir=$media"
    )
    dotnet build src/GPTRegent/GPTRegent.csproj -c Release --artifacts-path $art @properties --source "$env:USERPROFILE/.nuget/packages"
    if($LASTEXITCODE){throw 'E2 build failed'}
    if($Smoke){Copy-Item "$art/bin/GPTRegent/release/GPTRegent.dll" $stage;return}
    & $Python -B tools/game/wardrobe/package.py --void
    if($LASTEXITCODE){throw 'E2 four-pack verification failed'}
} finally {Pop-Location}
