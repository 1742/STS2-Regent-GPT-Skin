# Prepare sources only. Keep the ordinary package and the game outside this folder.
param([ValidatePattern('^[a-zA-Z0-9_-]+$')][string]$Name='reach-live')
$ErrorActionPreference='Stop'
Push-Location "$PSScriptRoot/../.."
try {
    $dest="build/$Name"
    if(Test-Path "$dest/mod"){throw "Already prepared: $dest/mod"}
    New-Item -ItemType Directory -Path "$dest/tools/game" | Out-Null
    # smoke.patch restores the old reader for the study's historical PCK.
    New-Item -ItemType Directory -Path "$dest/mod" | Out-Null
    Get-ChildItem -LiteralPath src/GPTRegent | Where-Object { $_.Name -notin 'FrameCache.cs','bin','obj' } |
        Copy-Item -Destination "$dest/mod" -Recurse
    Copy-Item -LiteralPath tools/game/CombatTest.cs,tools/game/smoke.ps1 -Destination "$dest/tools/game"
    Copy-Item -LiteralPath tools/aim/Aim.cs -Destination "$dest/mod"
    git apply --unidiff-zero --directory=$dest tools/aim/smoke.patch
    if($LASTEXITCODE){throw "Patch failed in $dest"}
    # Share current art and settlement scripts, but omit execution movies in the test DLL.
    $project="$dest/mod/GPTRegent.csproj"
    $xml=(Get-Content $project | Where-Object {$_ -notmatch 'game-build/execution-(media|h264)/'}) -join "`n"
    Set-Content $project ($xml.Replace('../../assets/','../../../assets/').Replace('../../tools/execution/','../../../tools/execution/').Replace('../../tools/game/','../tools/game/'))
    $launcher="$dest/tools/game/smoke.ps1"
    $text=Get-Content -Raw $launcher
    $text=$text.Replace("if(`$env:GPT_REGENT_BUBBLE -eq '1')","if(`$env:GPT_REGENT_METEOR -eq '1' -or `$env:GPT_REGENT_BUBBLE -eq '1')")
    Set-Content $launcher $text -NoNewline
} finally { Pop-Location }
