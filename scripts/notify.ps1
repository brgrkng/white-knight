<#
.SYNOPSIS
  White Knight reminder. Shows a Windows toast for anything in progress.

  Run by Task Scheduler (see install-notifier.ps1) with Windows PowerShell 5.1.
  - Reads progress.json from the local clone (one folder up from this script).
  - If a day, one-off or project is in_progress: one toast naming it and how
    long it has been open. Clicking opens the page on the live site.
  - Nothing in progress: does nothing. Never nags you to start something.
  - Outside notify.startHour..notify.endHour: does nothing (use -Force to test).
  - Any problem is logged to notify.log next to this script, never shown.
#>
param(
  [switch]$Force,
  [string]$ProgressPath
)

$ErrorActionPreference = 'Stop'
$Here = Split-Path -Parent $MyInvocation.MyCommand.Path
$LogPath = Join-Path $Here 'notify.log'

function Write-WkLog([string]$msg) {
  try {
    $line = '{0}  {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $msg
    Add-Content -Path $LogPath -Value $line -Encoding UTF8
    $lines = @(Get-Content -Path $LogPath -Encoding UTF8)
    if ($lines.Count -gt 300) { $lines[-200..-1] | Set-Content -Path $LogPath -Encoding UTF8 }
  } catch { }
}

function Show-WkToast([string]$title, [string[]]$lines, [string]$url) {
  $lines = @($lines | Where-Object { $_ } | Select-Object -First 2)
  if (Get-Module -ListAvailable -Name BurntToast) {
    try {
      Import-Module BurntToast -ErrorAction Stop
      $texts = @(New-BTText -Content $title)
      foreach ($l in $lines) { $texts += New-BTText -Content $l }
      $binding = New-BTBinding -Children $texts
      $visual = New-BTVisual -BindingGeneric $binding
      if ($url) { $content = New-BTContent -Visual $visual -Launch $url -ActivationType Protocol }
      else { $content = New-BTContent -Visual $visual }
      Submit-BTNotification -Content $content -UniqueIdentifier 'WhiteKnightReminder'
      return
    } catch { Write-WkLog "BurntToast failed, using built-in API: $($_.Exception.Message)" }
  }
  # Fallback: built-in WinRT API (Windows PowerShell 5.1 only)
  [void][Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime]
  [void][Windows.Data.Xml.Dom.XmlDocument, Windows.Data.Xml.Dom.XmlDocument, ContentType = WindowsRuntime]
  $e = { param($s) [System.Security.SecurityElement]::Escape([string]$s) }
  $launch = ''
  if ($url) { $launch = ' activationType="protocol" launch="' + (& $e $url) + '"' }
  $body = ($lines | ForEach-Object { '<text>' + (& $e $_) + '</text>' }) -join ''
  $xml = '<toast' + $launch + '><visual><binding template="ToastGeneric"><text>' + (& $e $title) + '</text>' + $body + '</binding></visual></toast>'
  $doc = New-Object Windows.Data.Xml.Dom.XmlDocument
  $doc.LoadXml($xml)
  $toast = [Windows.UI.Notifications.ToastNotification]::new($doc)
  $appId = '{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\WindowsPowerShell\v1.0\powershell.exe'
  [Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier($appId).Show($toast)
}

try {
  if (-not $ProgressPath) { $ProgressPath = Join-Path (Split-Path -Parent $Here) 'progress.json' }
  if (-not (Test-Path -LiteralPath $ProgressPath)) { Write-WkLog "progress.json not found at $ProgressPath"; exit 0 }
  try { $p = Get-Content -LiteralPath $ProgressPath -Raw -Encoding UTF8 | ConvertFrom-Json }
  catch { Write-WkLog "progress.json is not valid JSON: $($_.Exception.Message)"; exit 0 }
  if (-not $p -or -not $p.phases) { Write-WkLog 'progress.json has no phases'; exit 0 }

  $now = Get-Date
  if (-not $Force -and $p.notify) {
    $sh = 9; $eh = 23
    if ($null -ne $p.notify.startHour) { $sh = [int]$p.notify.startHour }
    if ($null -ne $p.notify.endHour) { $eh = [int]$p.notify.endHour }
    if ($now.Hour -lt $sh -or $now.Hour -gt $eh) { exit 0 }
  }

  $items = @()
  foreach ($ph in $p.phases) {
    foreach ($d in @($ph.days)) {
      if ($d -and $d.status -eq 'in_progress') {
        $items += [pscustomobject]@{ Label = "Day $($d.day)"; Title = [string]$d.title; Started = [string]$d.started; Page = ('days/day-{0:D2}.html' -f [int]$d.day) }
      }
    }
    foreach ($o in @($ph.oneOffs)) {
      if ($o -and $o.status -eq 'in_progress') {
        $items += [pscustomobject]@{ Label = 'One-off'; Title = ([string]$o.title -replace '^One-off:\s*', ''); Started = [string]$o.started; Page = [string]$o.page }
      }
    }
    if ($ph.project -and $ph.project.status -eq 'in_progress') {
      $items += [pscustomobject]@{ Label = "Phase $($ph.id) project"; Title = ([string]$ph.project.title -replace '^[^:]+:\s*', ''); Started = [string]$ph.project.started; Page = [string]$ph.project.page }
    }
  }
  if ($items.Count -eq 0) { exit 0 }

  foreach ($i in $items) {
    $open = $null
    if ($i.Started) { try { $open = ($now.Date - [datetime]::ParseExact($i.Started, 'yyyy-MM-dd', $null)).Days } catch { } }
    $i | Add-Member -NotePropertyName Open -NotePropertyValue $open
  }
  $items = @($items | Sort-Object -Property @{ Expression = { if ($null -eq $_.Open) { -1 } else { $_.Open } } } -Descending)
  $first = $items[0]

  function Format-Open($n) {
    if ($null -eq $n) { return 'In progress' }
    if ($n -le 0) { return 'Started today' }
    if ($n -eq 1) { return 'Open for 1 day' }
    return "Open for $n days"
  }

  $url = $null
  if ($p.siteUrl -and $first.Page) { $url = ([string]$p.siteUrl).TrimEnd('/') + '/' + $first.Page }

  if ($items.Count -eq 1) {
    $title = "White Knight: $($first.Label) is open"
    $lines = @($first.Title, ((Format-Open $first.Open) + '. Click to continue.'))
  } else {
    $title = "White Knight: $($items.Count) items in progress"
    $rest = ($items | Select-Object -Skip 1 | ForEach-Object { $_.Label }) -join ', '
    $lines = @(("{0}: {1} ({2})" -f $first.Label, $first.Title, (Format-Open $first.Open).ToLower()), "Also open: $rest")
  }
  Show-WkToast -title $title -lines $lines -url $url
} catch {
  Write-WkLog "Unexpected error: $($_.Exception.Message)"
  exit 0
}
