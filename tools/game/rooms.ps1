param([string]$Project,[string]$Godot)
$ErrorActionPreference='Stop'
Push-Location "$PSScriptRoot/../.."
try {
    foreach($name in 'shop','rest','hands-v003'){
        node "tools/game/$name.mjs" $PWD.Path $Project
        if($LASTEXITCODE){throw "Failed to export $name"}
    }
    $dest="$Project/gpt_regent/hands"
    New-Item -ItemType Directory -Force $dest | Out-Null
    foreach($name in 'point','rock','paper','scissors'){
        Copy-Item "assets/character/hands/v003/$name.png" "$dest/$name.sheet"
    }
    $alternate="$Project/gpt_regent/alternate/hands"
    New-Item -ItemType Directory -Force $alternate | Out-Null
    foreach($name in 'point','rock','paper','scissors'){
        Copy-Item "assets/character/hands/v004/$name.png" "$alternate/$name.sheet"
    }
    & $Godot --headless --path $Project --import
    if($LASTEXITCODE){throw 'Texture import failed'}
    foreach($name in 'regent-study','shop/shop','rest/rest','alternate/regent-study','alternate/shop/shop','alternate/rest/rest'){
        $file="$Project/gpt_regent/$name.png.import"
        [IO.File]::WriteAllText($file,[IO.File]::ReadAllText($file).Replace('mipmaps/generate=false','mipmaps/generate=true'))
    }
} finally {Pop-Location}
