# Prepare sources only. Keep the ordinary package and the game outside this folder.
param([ValidatePattern('^[a-zA-Z0-9_-]+$')][string]$Name='reach-live')
$ErrorActionPreference='Stop'
Push-Location "$PSScriptRoot/../.."
try {
    $dest="build/$Name"
    if(Test-Path "$dest/mod"){throw "Already prepared: $dest/mod"}
    New-Item -ItemType Directory -Path "$dest/tools/game" | Out-Null
    Copy-Item -LiteralPath mod -Destination "$dest/mod" -Recurse
    Copy-Item -LiteralPath tools/game/CombatTest.cs,tools/game/smoke.ps1 -Destination "$dest/tools/game"
    Copy-Item -LiteralPath tools/aim/Aim.cs -Destination "$dest/mod"
    git apply --unidiff-zero --directory=$dest tools/aim/smoke.patch
    if($LASTEXITCODE){throw "Patch failed in $dest"}
} finally { Pop-Location }
