param([string]$Godot='F:/Godot_v4.5.1-stable_mono_win64/Godot_v4.5.1-stable_mono_win64.exe',
    [switch]$Audit,[int]$Rounds=3)
$ErrorActionPreference='Stop'
$root=(Resolve-Path "$PSScriptRoot/../../..").Path
$base="$root/build/theora-c"
$work=New-Item -ItemType Directory -Force "$base/check"
Set-Content -LiteralPath "$work/project.godot" -Value 'config_version=5' -Encoding ascii
Copy-Item "$PSScriptRoot/theora-bench.gd" $work -Force
if($Audit){$Rounds=1}
for($i=1;$i -le $Rounds;$i++){
    foreach($q in 8,10){
        $media="$root/build/dav1d-b/v333/theora-$q"
        $log="$base/q$q-$i-$Audit.log"
        $launch=@('--path',('"' + $work.FullName + '"'),'--log-file',('"' + $log + '"'),'--script','res://theora-bench.gd')
        if($Audit){
            $dst=New-Item -ItemType Directory -Force "$base/q$q"
            $launch+='--resolution','320x180','--windowed','--',('"' + $media + '"'),('"' + $dst.FullName + '"')
        }else{
            $launch+='--headless','--',('"' + $media + '"')
        }
        $proc=Start-Process -FilePath $Godot -ArgumentList $launch -WindowStyle Hidden -PassThru
        $peak=0
        while(!$proc.WaitForExit(50)){
            $proc.Refresh()
            $peak=[Math]::Max([long]$peak,$proc.WorkingSet64)
        }
        $cpu=$proc.TotalProcessorTime.TotalMilliseconds
        if($cpu -le 0){throw 'Need the engine executable, not the console launcher'}
        $line=Select-String -LiteralPath $log -SimpleMatch 'Theora frames=839'
        if($proc.ExitCode -ne 0 -or !$line){Get-Content $log -Tail 12; throw "Failed Q$q"}
        "Q$q CPU_ms=$cpu sampled_MiB=$([math]::Round($peak/1MB,1)) $($line.Line)"
    }
}
