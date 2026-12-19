param([string]$Project,[string]$Godot)
$ErrorActionPreference='Stop'
Push-Location "$PSScriptRoot/../.."
try {
    foreach($name in 'shop','rest','hands-v003'){
        node "tools/game/$name.mjs" $PWD.Path $Project
        if($LASTEXITCODE){throw "Failed to export $name"}
    }
    $alternate="$Project/gpt_regent/alternate/hands"
    New-Item -ItemType Directory -Force $alternate | Out-Null
    foreach($name in 'point','rock','paper','scissors'){
        Copy-Item "assets/character/astra/hands/v004/export/$name.png" "$alternate/$name.sheet"
    }
    & $Godot --headless --path $Project --import
    if($LASTEXITCODE){throw 'Texture import failed'}
    # Godot compares import timestamps in whole seconds. Separate the first
    # import from the mipmap edits so the next scan sees every changed atlas.
    Start-Sleep -Milliseconds 1100
    # Preserve the original Godot IDs from the incremental release, including the terrace atlas.
    $legacyIds=@{
        'regent-study'='cmeqw1skngpka'
        'alternate/regent-study'='bytcwulubgsv6'
        'shop/shop'='bvsqvq8ujhfre'
        'rest/rest'='4ux4x3t7m1v5'
        'alternate/select'='q47ctt643ify'
    }
    foreach($name in 'regent-study','shop/shop','rest/rest','alternate/regent-study','alternate/shop/shop','alternate/rest/rest','alternate/select'){
        $file="$Project/gpt_regent/$name.png.import"
        $settings=[IO.File]::ReadAllText($file).Replace('mipmaps/generate=false','mipmaps/generate=true')
        if($legacyIds.ContainsKey($name)){
            $settings=$settings -replace 'uid="uid://[^"]+"',('uid="uid://'+$legacyIds[$name]+'"')
        }
        [IO.File]::WriteAllText($file,$settings)
    }
} finally {Pop-Location}
