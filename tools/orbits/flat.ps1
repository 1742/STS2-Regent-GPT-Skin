param([switch]$PackOnly)
$ErrorActionPreference='Stop'
Push-Location "$PSScriptRoot/../.."
try{
    $here=(Get-Location).Path.Replace('\','/')
    $dest="$here/build/astra-c"
    $project="$dest/project"
    $godot='F:/Godot_v4.5.1-stable_mono_win64/Godot_v4.5.1-stable_mono_win64_console.exe'
    if(!$PackOnly){
        foreach($tool in 'rig/build-v017','rig/hurt-legs','orbits/export'){
            node "tools/$tool.mjs" --flat
            if($LASTEXITCODE){throw $tool}
        }
    }
    node tools/game/atlas.mjs $here $project --alternate --flat
    if($LASTEXITCODE){throw 'C atlas failed'}
    'config_version=5'|Set-Content "$project/project.godot" -Encoding ascii
    Copy-Item tools/orbits/flat.gd "$project/pack.gd"
    & $godot --headless --path $project --log-file "$dest/import.log" --import
    if($LASTEXITCODE){throw 'C import failed'}
    & $godot --headless --path $project --log-file "$dest/pack.log" --script pack.gd -- "$dest/flat.pck"
    if($LASTEXITCODE){throw 'C pack failed'}
    ./tools/orbits/compile.ps1
}finally{Pop-Location}
