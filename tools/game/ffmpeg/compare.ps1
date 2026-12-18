$ErrorActionPreference='Stop'
$root=(Resolve-Path "$PSScriptRoot/../../..").Path
$work="$root/build/dav1d-b/v333"
foreach($variant in 'A','17-5','14-5'){
    $opt=if($variant -eq 'A'){''}else{$variant}
    dotnet build "$PSScriptRoot/Bench.csproj" -c Release --artifacts-path "$work/bench-$variant" "-p:Av1Preset=$opt" --nologo -v:q
    if($LASTEXITCODE){throw "Bench build $variant"}
}
$run=(New-Item -ItemType Directory "$work/perf-$(Get-Date -Format yyyyMMdd-HHmmss)").FullName
Write-Output $run
foreach($variant in 'A','17-5','14-5','17-5','14-5','A','14-5','A','17-5'){
    $mode=if($variant -eq 'A'){'ff'}else{'av1'}
    dotnet --roll-forward Major "$work/bench-$variant/bin/Bench/release/Bench.dll" $mode |
        Tee-Object -FilePath "$run/$variant.txt" -Append
    if($LASTEXITCODE){throw "Bench $variant"}
}
