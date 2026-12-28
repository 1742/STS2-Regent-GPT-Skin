# Local production backup. The version is not a game build and has no game installation step.
[CmdletBinding()]
param(
    [ValidatePattern('^void-lord-v004-[a-zA-Z0-9_-]+$')]
    [string]$Name = 'void-lord-v004-selection'
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
$project = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..\..\..')).Path
$inventory = Get-Content -LiteralPath (Join-Path $project 'tools/inventory/character.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$group = $inventory.groups | Where-Object { $_.id -eq 'character.lord.void.design004' }
if ($group.build.Count -ne 0) { throw 'Cannot include build inputs' }
$archive = Join-Path $project "backups/production/$Name.zip"
$recovery = Join-Path $project "build/void-lord-silhouette-v004/$Name-restored"
foreach ($candidate in @($archive,"$archive.sha256",$recovery)) {
    if (Test-Path -LiteralPath $candidate) { throw "Already exists. Choose a new -Name for another snapshot. $candidate" }
}
$prefixes = @('design/character/void-lord/v004/','assets/character/lord/void/v004/','tools/rig/void-lord-v004/')
$fixed = @(
    'docs/phase-01-void-lord.md', 'docs/character/void-lord-v004.md',
    'design/character/lord/design.png', 'design/character/astra/design.png',
    'assets/character/lord/battle/v016/source/idle.png', 'assets/vfx/sovereign/design/v002/shattered-star.png',
    'assets/character/lord/void/v002/source/D2.png', 'references/void-lord-v002/style.png'
)
$names = [System.Collections.Generic.SortedSet[string]]::new([System.StringComparer]::Ordinal)
foreach ($pattern in ($group.source + $group.tools + $group.preview + @('references/void-lord-v002/style.png'))) {
    if ([System.IO.Path]::IsPathRooted($pattern) -or $pattern.Contains('..')) { throw "Unexpected pattern $pattern" }
    $matchesFound = @(Get-ChildItem -File -Path (Join-Path $project $pattern))
    if (-not $matchesFound.Count) { throw "Missing input $pattern" }
    foreach ($f in $matchesFound) {
        $relative = [System.IO.Path]::GetRelativePath($project,$f.FullName).Replace('\','/')
        if (($relative -notin $fixed) -and -not ($prefixes | Where-Object { $relative.StartsWith($_) })) { throw $relative }
        if (($f.Attributes -band [System.IO.FileAttributes]::ReparsePoint) -or $relative.Contains('..')) { throw $relative }
        [void]$names.Add($relative)
    }
}
$utf8 = [System.Text.UTF8Encoding]::new($false)
$sums = [System.Text.StringBuilder]::new()
$container = [System.IO.Compression.ZipFile]::Open($archive,[System.IO.Compression.ZipArchiveMode]::Create)
try {
    foreach ($relative in $names) {
        $inputPath = Join-Path $project $relative
        $hash = (Get-FileHash -LiteralPath $inputPath -Algorithm SHA256).Hash.ToLowerInvariant()
        [void]$sums.Append("$hash  $relative`n")
        $level = if ($relative -match '\.(png|jpg)$') {
            [System.IO.Compression.CompressionLevel]::NoCompression
        } else { [System.IO.Compression.CompressionLevel]::Optimal }
        [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($container,$inputPath,$relative,$level)
    }
    $writer = [System.IO.StreamWriter]::new($container.CreateEntry('v004-files.sha256').Open(),$utf8)
    try { $writer.Write($sums.ToString()) } finally { $writer.Dispose() }
} finally { $container.Dispose() }

[System.IO.Compression.ZipFile]::ExtractToDirectory($archive,$recovery)
$manifest = Join-Path $recovery 'v004-files.sha256'
if ([System.IO.File]::ReadAllText($manifest,$utf8) -cne $sums.ToString()) { throw 'Changed manifest' }
foreach ($line in (Get-Content -LiteralPath $manifest -Encoding UTF8)) {
    $digest,$relative = $line -split '  ',2
    $restored = Join-Path $recovery $relative
    if ((Get-FileHash -LiteralPath $restored -Algorithm SHA256).Hash -ne $digest) { throw "Damaged entry $relative" }
}
$archiveHash = (Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash.ToLowerInvariant()
[System.IO.File]::WriteAllText("$archive.sha256","$archiveHash  $Name.zip`n",$utf8)
Write-Output "Verified $($names.Count) entries and manifest in $archive"
Write-Output "SHA-256 $archiveHash"
Write-Output "Reconstruction copy $recovery"
