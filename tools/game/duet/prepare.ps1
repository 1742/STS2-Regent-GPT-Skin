$ErrorActionPreference='Stop'
$root=(Resolve-Path "$PSScriptRoot/../../..").Path
$dest="$root/build/duet-test/game"
$base="$root/build/compat086"
if(Test-Path $dest){throw 'Use an empty game destination'}
New-Item -ItemType Directory -Path $dest,"$dest/mods" | Out-Null
Get-ChildItem "$base/game" -File | ForEach-Object {Copy-Item -LiteralPath $_.FullName -Destination $dest}
foreach($folder in 'controller_config','data_sts2_windows_x86_64'){Copy-Item -LiteralPath "$base/game/$folder" -Destination $dest -Recurse}
Copy-Item -LiteralPath "$base/content/GPTRegent" -Destination "$dest/mods" -Recurse
node "$PSScriptRoot/bake.cjs"
if($LASTEXITCODE){throw 'duet sprite bake failed'}
