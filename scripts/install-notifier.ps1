<#
.SYNOPSIS
  Registers the "White Knight reminders" scheduled task for the current user.

  Window and interval come from progress.json -> notify (startHour, endHour,
  everyHours). Re-run after changing them. No admin rights needed.
  Uninstall: .\scripts\uninstall-notifier.ps1
#>
$ErrorActionPreference = 'Stop'
$Here = Split-Path -Parent $MyInvocation.MyCommand.Path
$Root = Split-Path -Parent $Here
$TaskName = 'White Knight reminders'

$p = Get-Content (Join-Path $Root 'progress.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$start = 9; $end = 23; $every = 2
if ($p.notify) {
  if ($null -ne $p.notify.startHour) { $start = [int]$p.notify.startHour }
  if ($null -ne $p.notify.endHour) { $end = [int]$p.notify.endHour }
  if ($null -ne $p.notify.everyHours) { $every = [int]$p.notify.everyHours }
}
if ($end -le $start -or $every -lt 1) { throw "Bad notify window in progress.json ($start..$end every $every h)" }

# Prefer the VBS wrapper (no console flash). If VBScript is unavailable, use conhost --headless.
$vbs = Join-Path $Here 'notify-hidden.vbs'
$ps1 = Join-Path $Here 'notify.ps1'
$psArgs = "-NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$ps1`""
if (Test-Path "$env:SystemRoot\System32\vbscript.dll") {
  $action = New-ScheduledTaskAction -Execute "$env:SystemRoot\System32\wscript.exe" -Argument "`"$vbs`"" -WorkingDirectory $Here
  $how = 'wscript + notify-hidden.vbs'
} else {
  $action = New-ScheduledTaskAction -Execute "$env:SystemRoot\System32\conhost.exe" -Argument "--headless $env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe $psArgs" -WorkingDirectory $Here
  $how = 'conhost --headless'
}

$at = (Get-Date).Date.AddHours($start)
$trigger = New-ScheduledTaskTrigger -Daily -At $at
$rep = (New-ScheduledTaskTrigger -Once -At $at -RepetitionInterval (New-TimeSpan -Hours $every) -RepetitionDuration (New-TimeSpan -Hours ($end - $start) -Minutes 1)).Repetition
$trigger.Repetition = $rep

$user = [System.Security.Principal.WindowsIdentity]::GetCurrent().Name
$principal = New-ScheduledTaskPrincipal -UserId $user -LogonType Interactive -RunLevel Limited   # "Run only when user is logged on"
$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable -ExecutionTimeLimit (New-TimeSpan -Minutes 5) -MultipleInstances IgnoreNew

Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger -Principal $principal -Settings $settings `
  -Description "Toast reminder for in-progress White Knight lessons. Reads $Root\progress.json." -Force | Out-Null

Write-Host "Registered '$TaskName': every $every h from ${start}:00 to ${end}:00, via $how." -ForegroundColor Green
Write-Host "Test now:  Start-ScheduledTask -TaskName '$TaskName'   (shows a toast only if something is in progress and it's inside the window)"
