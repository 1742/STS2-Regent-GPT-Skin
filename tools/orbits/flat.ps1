param([switch]$PackOnly,[switch]$Lord)
$ErrorActionPreference='Stop'
Push-Location "$PSScriptRoot/../.."
try{
    $here=(Get-Location).Path.Replace('\','/')
    $dest=if($Lord){"$here/build/lord-orbits"}else{"$here/build/astra-c"}
    $flags=if($Lord){'--lord'}else{'--flat'}
    $project="$dest/project"
    $godot='F:/Godot_v4.5.1-stable_mono_win64/Godot_v4.5.1-stable_mono_win64_console.exe'
    if($Lord -and !$PackOnly){
        if(!(Test-Path build/astra-hurt/calf/export/regent-study.json)){
            node tools/rig/hurt-legs.mjs
            if($LASTEXITCODE){throw 'Hurt bake failed'}
        }
        node tools/orbits/export.mjs --lord
        if($LASTEXITCODE){throw 'Lord export failed'}
    }elseif(!$PackOnly){
        foreach($tool in 'rig/build-v017','rig/hurt-legs','orbits/export'){
            node "tools/$tool.mjs" --flat
            if($LASTEXITCODE){throw $tool}
        }
    }
    if($Lord){node tools/game/atlas.mjs $here $project --lord}
    else{node tools/game/atlas.mjs $here $project --alternate --flat}
    if($LASTEXITCODE){throw 'Study atlas failed'}
    if($Lord){
        node tools/orbits/lord-check.mjs
        if($LASTEXITCODE){throw 'Lord rig check failed'}
    }
    'config_version=5'|Set-Content "$project/project.godot" -Encoding ascii
    Copy-Item tools/orbits/flat.gd "$project/pack.gd"
    & $godot --headless --path $project --log-file "$dest/import.log" --import
    if($LASTEXITCODE){throw 'Study import failed'}
    & $godot --headless --path $project --log-file "$dest/pack.log" --script pack.gd -- "$dest/flat.pck" $flags
    if($LASTEXITCODE){throw 'Study pack failed'}
    ./tools/orbits/compile.ps1
}finally{Pop-Location}
