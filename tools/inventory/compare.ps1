# Compare a rebuilt normal package to the preserved ZIP without loading game code.
param(
    [Parameter(Mandatory)] [string]$Rebuilt,
    [string]$Release = "$PSScriptRoot/../../backups/releases/0.2.74/GPTRegent-0.2.74.zip",
    [switch]$OptimizedAssets
)
$ErrorActionPreference='Stop'
function Get-ManagedSummary([IO.Stream]$Stream) {
    $pe=[System.Reflection.PortableExecutable.PEReader]::new($Stream)
    try {
        $meta=[System.Reflection.Metadata.PEReaderExtensions]::GetMetadataReader($pe)
        $dir=$pe.PEHeaders.CorHeader.ResourcesDirectory
        $data=$pe.GetSectionData($dir.RelativeVirtualAddress).GetReader(0,$dir.Size)
        $resources=@{}
        foreach($handle in $meta.ManifestResources) {
            $item=$meta.GetManifestResource($handle)
            $key=$meta.GetString($item.Name)
            if(!$item.Implementation.IsNil){throw "External resource $key"}
            $data.Offset=$item.Offset
            $size=$data.ReadInt32()
            $resources.Add($key,[Convert]::ToHexString([Security.Cryptography.SHA256]::HashData($data.ReadBytes($size))))
        }
        $methods=[Collections.Generic.List[string]]::new()
        foreach($handle in $meta.MethodDefinitions) {
            $def=$meta.GetMethodDefinition($handle)
            if(!$def.RelativeVirtualAddress){continue}
            $body=[System.Reflection.Metadata.PEReaderExtensions]::GetMethodBody($pe,$def.RelativeVirtualAddress)
            $bytes=$pe.GetSectionData($def.RelativeVirtualAddress).GetReader(0,$body.Size).ReadBytes($body.Size)
            $methods.Add($meta.GetString($def.Name)+' '+[Convert]::ToHexString([Security.Cryptography.SHA256]::HashData($bytes)))
        }
        return @{Resources=$resources; Methods=$methods}
    } finally {$pe.Dispose()}
}
function Get-PackEntries([IO.Stream]$Stream) {
    # Godot 4.5 PCK v3. Incremental releases and full builds order files differently.
    $reader=[IO.BinaryReader]::new($Stream)
    try {
        if($reader.ReadUInt32() -ne 0x43504447 -or $reader.ReadUInt32() -ne 3){throw 'Expected GDPC v3'}
        $Stream.Position=24
        $base=$reader.ReadInt64()
        $Stream.Position=$reader.ReadInt64()
        $count=$reader.ReadInt32()
        if($count -lt 1 -or $count -gt 100000){throw 'Invalid PCK table'}
        $files=[Collections.Generic.Dictionary[string,string]]::new([StringComparer]::Ordinal)
        for($i=0;$i -lt $count;$i++){
            $length=$reader.ReadInt32()
            if($length -lt 1 -or $length -gt 4096){throw 'Invalid name length'}
            $name=[Text.Encoding]::UTF8.GetString($reader.ReadBytes($length)).TrimEnd([char]0)
            $offset=$reader.ReadInt64()
            $size=$reader.ReadInt64()
            $md5=[Convert]::ToHexString($reader.ReadBytes(16))
            if($reader.ReadInt32() -ne 0 -or $offset -lt 0 -or $size -lt 0 -or
               $base+$offset+$size -gt $Stream.Length){throw "Invalid PCK entry $name"}
            $next=$Stream.Position
            $Stream.Position=$base+$offset
            $bytes=$reader.ReadBytes($size)
            if([Convert]::ToHexString([Security.Cryptography.MD5]::HashData($bytes)) -ne $md5){throw "Bad entry $name"}
            $files.Add($name,[Convert]::ToHexString([Security.Cryptography.SHA256]::HashData($bytes)))
            $Stream.Position=$next
        }
        return $files
    } finally {$reader.Dispose()}
}
$zip=[IO.Compression.ZipFile]::OpenRead((Resolve-Path -LiteralPath $Release).Path)
try {
    $stream=[IO.MemoryStream]::new()
    $inputFile=$zip.GetEntry('GPTRegent/GPTRegent.dll').Open()
    try {$inputFile.CopyTo($stream)} finally {$inputFile.Dispose()}
    $stream.Position=0
    $original=Get-ManagedSummary $stream
    $file=(Resolve-Path -LiteralPath "$Rebuilt/GPTRegent.dll").Path
    $fresh=Get-ManagedSummary ([IO.File]::OpenRead($file))
    $entries=$original.Resources
    if($OptimizedAssets){
        $entries['GPTRegent.Execution.player.gd']=(Get-FileHash "$PSScriptRoot/../../src/GPTRegent/Execution/player.gd").Hash
        # Independently measured on the approved 0.2.73 contact-frame trial.
        $entries['GPTRegent.Execution.astra.bin']='835130B3CBD78B14E5B42026E5DF167BF56016E0AF5CC7CE45DCAF6AD9BA5698'
        $entries['GPTRegent.Execution.lord.bin']='4F7A821B5C6F364B6E235555A8F9C2D567AB3DD1003EBFD26853FE96E1E6393E'
        foreach($pair in @(
            @('GPTRegentVideo.dll','GPTRegentVideo.dll'),
            @('FFmpeg-LGPL.txt','ffmpeg-8.0.4/COPYING.LGPLv2.1')
        )){
            if((Get-FileHash "$Rebuilt/$($pair[0])").Hash -ne (Get-FileHash "$PSScriptRoot/../../build/ffmpeg-a/$($pair[1])").Hash){throw "Mismatch: $($pair[0])"}
        }
    }
    $diff=@($entries.Keys | Where-Object {$entries[$_] -ne $fresh.Resources[$_]})
    if($diff.Count -or $entries.Count -ne $fresh.Resources.Count){throw "Embedded resource mismatch: $diff"}
    Write-Output "$($entries.Count) embedded resources verified"
    if($OptimizedAssets){
        Write-Output 'A decoder and license verified. Skipping IL comparison against Media Foundation build.'
    }else{
        if($original.Methods.Count -ne $fresh.Methods.Count){throw 'Method count mismatch'}
        for($i=0; $i -lt $fresh.Methods.Count; $i++){
            if($fresh.Methods[$i] -ne $original.Methods[$i]){throw "IL differs at $i $($original.Methods[$i])"}
        }
        Write-Output "$($fresh.Methods.Count) method bodies identical"
    }
    $entry=$zip.GetEntry('GPTRegent/GPTRegent.json').Open()
    try {$hash=(Get-FileHash -InputStream $entry).Hash} finally {$entry.Dispose()}
    if((Get-FileHash -LiteralPath "$Rebuilt/GPTRegent.json").Hash -ne $hash){throw 'JSON SHA-256 mismatch'}
    Write-Output 'GPTRegent.json identical'
    foreach($name in 'GPTRegentVideo.dll','FFmpeg-LGPL.txt'){
        $entry=$zip.GetEntry("GPTRegent/$name")
        if(!$entry -and $OptimizedAssets){continue}
        if(!$entry){throw "Missing $name in release ZIP"}
        $stream=$entry.Open()
        try {$expected=(Get-FileHash -InputStream $stream).Hash} finally {$stream.Dispose()}
        if((Get-FileHash -LiteralPath "$Rebuilt/$name").Hash -ne $expected){throw "$name SHA-256 mismatch"}
        Write-Output "$name identical"
    }
    $packed=[IO.MemoryStream]::new()
    $source=$zip.GetEntry('GPTRegent/GPTRegent.pck').Open()
    try {$source.CopyTo($packed)} finally {$source.Dispose()}
    $packed.Position=0
    $old=Get-PackEntries $packed
    $new=Get-PackEntries ([IO.File]::OpenRead((Resolve-Path -LiteralPath "$Rebuilt/GPTRegent.pck").Path))
    $changed=@($old.Keys | Where-Object {$old[$_] -ne $new[$_]})
    $added=@($new.Keys | Where-Object {!$old.ContainsKey($_)})
    if($changed.Count -or $added.Count){throw "Missing or changed: $changed; extra: $added"}
    Write-Output "$($old.Count) PCK entry names and SHA-256 hashes identical"
} finally {$zip.Dispose()}
