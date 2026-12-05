' Launches notify.ps1 with no console window (Task Scheduler runs this).
' Uses Windows PowerShell 5.1 (powershell.exe), which the toast API needs.
Set fso = CreateObject("Scripting.FileSystemObject")
dir = fso.GetParentFolderName(WScript.ScriptFullName)
cmd = "powershell.exe -NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File """ & dir & "\notify.ps1"""
CreateObject("WScript.Shell").Run cmd, 0, False
