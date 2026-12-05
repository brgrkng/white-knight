<#
.SYNOPSIS
  Removes the "White Knight reminders" scheduled task. Leaves BurntToast installed
  (remove it with: Uninstall-Module BurntToast).
#>
$TaskName = 'White Knight reminders'
if (Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue) {
  Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false
  Write-Host "Removed scheduled task '$TaskName'." -ForegroundColor Green
} else {
  Write-Host "No task named '$TaskName' found." -ForegroundColor Yellow
}
$log = Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Path) 'notify.log'
if (Test-Path $log) { Write-Host "Log file left in place: $log" }
