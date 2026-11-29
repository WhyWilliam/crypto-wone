$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Join-Path $PSScriptRoot '..')
$secret = Read-Host 'Telegram bot token' -AsSecureString
$pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
try {
  $env:TELEGRAM_BOT_TOKEN = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
  $worker = Start-Process -FilePath (Get-Command node.exe).Source -ArgumentList 'bot/start.mjs' -WorkingDirectory (Get-Location).Path -WindowStyle Hidden -PassThru
  Write-Output ('Bot process ' + $worker.Id)
} finally {
  Remove-Item Env:TELEGRAM_BOT_TOKEN -ErrorAction SilentlyContinue
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
  $secret.Dispose()
}
