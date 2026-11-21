# OpportunityAI - queue worker watchdog (idempotent)
# Ensures exactly 2 queue workers are running. Safe to run from
# Windows Task Scheduler (at logon + every few minutes) and from the
# manual start_queue_worker.bat - it never starts more than needed.
$ErrorActionPreference = 'SilentlyContinue'

$php = 'C:\xampp\php\php.exe'
$base = 'C:\Users\fekadu\Documents\scolarship\backendais'
$target = 2

function Get-WorkerCount {
    (Get-CimInstance Win32_Process -Filter "Name='php.exe'" |
        Where-Object { $_.CommandLine -match 'queue:work' }).Count
}

$count = Get-WorkerCount
while ($count -lt $target) {
    Start-Process -FilePath $php `
        -ArgumentList 'artisan queue:work --queue=discovery,default,embeddings --tries=1' `
        -WorkingDirectory $base -WindowStyle Hidden
    Start-Sleep -Seconds 2
    $count = Get-WorkerCount
}

$now = Get-Date -Format 'yyyy-MM-dd HH:mm:ss'
"[$now] queue:work processes running: $count (target $target)" | Out-File -FilePath "$base\storage\logs\worker_watch.log" -Append