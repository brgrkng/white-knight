<#
.SYNOPSIS
  White Knight course helper. Starts days/projects and shows status.

.EXAMPLE
  .\course.ps1 status
  .\course.ps1 start 3              # start Day 3
  .\course.ps1 start project 0      # start the Phase 0 project
  .\course.ps1 start oneoff 1       # start Phase 1's (first) one-off
  .\course.ps1 open                 # open the current lesson on the live site
  .\course.ps1 start 3 -NoCommit    # update progress.json only

  Finishing (status = done) is deliberately NOT here: it goes through a
  Claude Code session, which checks the completion bar first.
#>
[CmdletBinding()]
param(
  [Parameter(Position = 0)][string]$Command = 'status',
  [Parameter(Position = 1)][string]$Arg1,
  [Parameter(Position = 2)][string]$Arg2,
  [Parameter(Position = 3)][string]$Arg3,
  [switch]$NoCommit,
  [switch]$Force
)

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$ProgressFile = Join-Path $Root 'progress.json'

# ---------- JSON (2-space, same layout as JSON.stringify(x, null, 2)) ----------
function ConvertTo-WkJsonString([string]$s) {
  $sb = New-Object System.Text.StringBuilder
  foreach ($ch in $s.ToCharArray()) {
    switch ($ch) {
      '"'  { [void]$sb.Append('\"') }
      '\'  { [void]$sb.Append('\\') }
      "`n" { [void]$sb.Append('\n') }
      "`r" { [void]$sb.Append('\r') }
      "`t" { [void]$sb.Append('\t') }
      default {
        if ([int]$ch -lt 0x20) { [void]$sb.AppendFormat('\u{0:x4}', [int]$ch) } else { [void]$sb.Append($ch) }
      }
    }
  }
  '"' + $sb.ToString() + '"'
}
function ConvertTo-WkJson($v, [int]$lvl = 0) {
  $pad = '  ' * ($lvl + 1); $end = '  ' * $lvl
  if ($null -eq $v) { return 'null' }
  if ($v -is [bool]) { if ($v) { return 'true' } else { return 'false' } }
  if ($v -is [string]) { return ConvertTo-WkJsonString $v }
  if ($v -is [int] -or $v -is [long] -or $v -is [double] -or $v -is [decimal]) {
    return [string]::Format([Globalization.CultureInfo]::InvariantCulture, '{0}', $v)
  }
  if ($v -is [System.Collections.IEnumerable] -and -not ($v -is [System.Collections.IDictionary]) -and -not ($v -is [pscustomobject])) {
    $parts = @(); foreach ($x in $v) { $parts += $pad + (ConvertTo-WkJson $x ($lvl + 1)) }
    if ($parts.Count -eq 0) { return '[]' }
    return "[`n" + ($parts -join ",`n") + "`n$end]"
  }
  $props = @($v.PSObject.Properties | Where-Object { $_.MemberType -eq 'NoteProperty' })
  if ($props.Count -eq 0) { return '{}' }
  $parts = @(); foreach ($p in $props) { $parts += $pad + (ConvertTo-WkJsonString $p.Name) + ': ' + (ConvertTo-WkJson $p.Value ($lvl + 1)) }
  return "{`n" + ($parts -join ",`n") + "`n$end}"
}

function Read-Progress {
  if (-not (Test-Path $ProgressFile)) { throw "progress.json not found at $ProgressFile" }
  Get-Content -Raw -Encoding UTF8 $ProgressFile | ConvertFrom-Json
}
function Save-Progress($p) {
  $json = (ConvertTo-WkJson $p) + "`n"
  [IO.File]::WriteAllText($ProgressFile, $json, (New-Object System.Text.UTF8Encoding $false))
}

# ---------- items ----------
function Get-Items($p) {
  $items = @()
  foreach ($ph in $p.phases) {
    foreach ($d in @($ph.days)) {
      if ($null -eq $d) { continue }
      $items += [pscustomobject]@{ Type = 'day'; Phase = $ph.id; Key = [int]$d.day; Label = "Day $($d.day)"; Obj = $d; Page = ('days/day-{0:D2}.html' -f [int]$d.day) }
    }
    $i = 0
    foreach ($o in @($ph.oneOffs)) {
      if ($null -eq $o) { continue }
      $i++
      $items += [pscustomobject]@{ Type = 'oneoff'; Phase = $ph.id; Key = $i; Label = "Phase $($ph.id) one-off"; Obj = $o; Page = $o.page }
    }
    if ($ph.project) {
      $items += [pscustomobject]@{ Type = 'project'; Phase = $ph.id; Key = 0; Label = "Phase $($ph.id) project"; Obj = $ph.project; Page = $ph.project.page }
    }
  }
  $items
}
function Get-OpenDays([string]$started) {
  if (-not $started) { return $null }
  try { return ((Get-Date).Date - [datetime]::ParseExact($started, 'yyyy-MM-dd', $null)).Days } catch { return $null }
}
function Format-Open($n) { if ($null -eq $n) { '' } elseif ($n -eq 0) { 'started today' } elseif ($n -eq 1) { 'open 1 day' } else { "open $n days" } }
function Get-SiteUrl($p, $page) {
  if ($p.siteUrl) { return ($p.siteUrl.TrimEnd('/') + '/' + $page) }
  return (Join-Path $Root ($page -replace '/', '\'))
}

# ---------- git ----------
function Invoke-Git([string[]]$gitArgs) {
  $out = & git -C $Root @gitArgs 2>&1
  [pscustomobject]@{ Code = $LASTEXITCODE; Out = ($out | Out-String).Trim() }
}
function Sync-Before {
  if ($NoCommit) { return }
  $r = Invoke-Git @('pull', '--rebase', '--autostash', '-q')
  if ($r.Code -ne 0) { Write-Warning "git pull failed (continuing with local copy): $($r.Out)" }
}
function Commit-Progress([string]$message) {
  if ($NoCommit) { Write-Host "  (-NoCommit: progress.json updated locally only)" -ForegroundColor DarkGray; return }
  $r = Invoke-Git @('add', 'progress.json'); if ($r.Code -ne 0) { Write-Warning "git add failed: $($r.Out)"; return }
  $r = Invoke-Git @('commit', '-q', '-m', $message)
  if ($r.Code -ne 0) { Write-Warning "git commit failed: $($r.Out)"; return }
  $r = Invoke-Git @('push', '-q')
  if ($r.Code -ne 0) { Write-Warning "Committed locally but push failed: $($r.Out)`n  Run 'git push' later. Reminders still work (they read the local file)." }
  else { Write-Host "  Committed and pushed: $message" -ForegroundColor DarkGray }
}

# ---------- commands ----------
function Show-Status {
  $p = Read-Progress
  $items = Get-Items $p
  $days = @($items | Where-Object Type -eq 'day')
  $done = @($days | Where-Object { $_.Obj.status -eq 'done' }).Count
  Write-Host ''
  Write-Host ("White Knight  -  {0}/{1} days done" -f $done, $days.Count) -ForegroundColor Cyan
  if ($p.startedCourse) { Write-Host ("Course started {0} ({1} days ago)" -f $p.startedCourse, (Get-OpenDays $p.startedCourse)) -ForegroundColor DarkGray }
  $prog = @($items | Where-Object { $_.Obj.status -eq 'in_progress' } | Sort-Object { $_.Obj.started })
  Write-Host ''
  if ($prog.Count) {
    Write-Host 'In progress:' -ForegroundColor Yellow
    foreach ($it in $prog) {
      Write-Host ("  {0,-18} {1}  [{2}, since {3}]" -f $it.Label, ($it.Obj.title -replace '^(One-off|Phase \d+ project|Capstone deliverable):\s*', ""), (Format-Open (Get-OpenDays $it.Obj.started)), $it.Obj.started)
      Write-Host ("  {0,-18} {1}" -f '', (Get-SiteUrl $p $it.Page)) -ForegroundColor DarkGray
    }
  } else { Write-Host 'Nothing in progress.' -ForegroundColor DarkGray }
  $lastDone = 0; foreach ($d in $days) { if ($d.Obj.status -eq 'done' -and $d.Key -gt $lastDone) { $lastDone = $d.Key } }
  $next = $days | Where-Object { $_.Obj.status -eq 'not_started' -and $_.Key -gt $lastDone } | Select-Object -First 1
  if (-not $next) { $next = $days | Where-Object { $_.Obj.status -eq 'not_started' } | Select-Object -First 1 }
  Write-Host ''
  if ($next) {
    Write-Host ("Next day:   Day {0}: {1}" -f $next.Key, $next.Obj.title) -ForegroundColor Green
    Write-Host ("            {0}" -f (Get-SiteUrl $p $next.Page)) -ForegroundColor DarkGray
    Write-Host ("            start with: .\course.ps1 start {0}" -f $next.Key) -ForegroundColor DarkGray
  }
  $curPhase = if ($next) { $next.Phase } else { 99 }
  foreach ($x in @($items | Where-Object { $_.Type -ne 'day' -and $_.Obj.status -eq 'not_started' -and $_.Phase -le $curPhase -and $_.Phase -ge ($curPhase - 1) })) {
    Write-Host ('Available:  {0}: {1}' -f $x.Label, ($x.Obj.title -replace '^[^:]+:\s*', "")) -ForegroundColor DarkGray
  }
  Write-Host ''
}

function Start-Item {
  if (-not $Arg1) { throw "Usage: .\course.ps1 start <day> | start project <phase> | start oneoff <phase> [n]" }
  Sync-Before
  $p = Read-Progress
  $items = Get-Items $p
  switch -Regex ($Arg1) {
    '^\d+$' { $it = $items | Where-Object { $_.Type -eq 'day' -and $_.Key -eq [int]$Arg1 } }
    '^project$' {
      if ($Arg2 -notmatch '^\d+$') { throw 'Usage: .\course.ps1 start project <phase number>' }
      $it = $items | Where-Object { $_.Type -eq 'project' -and $_.Phase -eq [int]$Arg2 }
    }
    '^one-?off$' {
      if ($Arg2 -notmatch '^\d+$') { throw 'Usage: .\course.ps1 start oneoff <phase number> [n]' }
      $n = 1; if ($Arg3 -match '^\d+$') { $n = [int]$Arg3 }
      $it = $items | Where-Object { $_.Type -eq 'oneoff' -and $_.Phase -eq [int]$Arg2 -and $_.Key -eq $n }
    }
    default { throw "Unknown start target '$Arg1'." }
  }
  if (-not $it) { throw "No such item: $Arg1 $Arg2" }
  $it = @($it)[0]
  $o = $it.Obj
  if ($o.status -eq 'in_progress') { Write-Host "$($it.Label) is already in progress (since $($o.started)). Nothing changed." -ForegroundColor Yellow; return }
  if ($o.status -eq 'done' -and -not $Force) { Write-Host "$($it.Label) is already done ($($o.completed)). Use -Force to reopen it." -ForegroundColor Yellow; return }

  $todayStr = (Get-Date).ToString('yyyy-MM-dd')
  $o.status = 'in_progress'
  $o.started = $todayStr
  $o.completed = $null
  if (-not $p.startedCourse) { $p.startedCourse = $todayStr }
  Save-Progress $p

  $others = @($items | Where-Object { $_.Obj.status -eq 'in_progress' -and $_.Obj -ne $o })
  Write-Host ''
  Write-Host ("Started {0}: {1}" -f $it.Label, ($o.title -replace '^(One-off|Phase \d+ project|Capstone deliverable):\s*', "")) -ForegroundColor Green
  Write-Host ("  {0}" -f (Get-SiteUrl $p $it.Page)) -ForegroundColor DarkGray
  if ($others.Count) { Write-Host ("  Also open: " + (($others | ForEach-Object { $_.Label }) -join ', ')) -ForegroundColor Yellow }
  $msg = if ($it.Type -eq 'day') { "Start day $($it.Key): $($o.title)" } else { "Start $($it.Label.ToLower()): $($o.title -replace '^[^:]+:\s*', '')" }
  Commit-Progress $msg
  Write-Host ''
}

function Open-Lesson {
  $p = Read-Progress
  $items = Get-Items $p
  if ($Arg1 -match '^\d+$') { $it = $items | Where-Object { $_.Type -eq 'day' -and $_.Key -eq [int]$Arg1 } | Select-Object -First 1 }
  else {
    $it = $items | Where-Object { $_.Obj.status -eq 'in_progress' } | Sort-Object { $_.Obj.started } | Select-Object -First 1
    if (-not $it) { $it = $items | Where-Object { $_.Type -eq 'day' -and $_.Obj.status -eq 'not_started' } | Select-Object -First 1 }
  }
  if (-not $it) { Write-Host 'Nothing to open.'; return }
  $url = Get-SiteUrl $p $it.Page
  Write-Host "Opening $url"
  Start-Process $url
}

try {
  switch ($Command.ToLower()) {
    'status' { Show-Status }
    'start'  { Start-Item }
    'open'   { Open-Lesson }
    'help'   { Get-Help $MyInvocation.MyCommand.Path -Examples }
    default  { Write-Host "Unknown command '$Command'. Try: status, start, open, help" -ForegroundColor Red; exit 1 }
  }
} catch {
  Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
  exit 1
}
