$file = Join-Path $PSScriptRoot '.env'
if (!(Test-Path $file)) {
    Set-Content $file "DB_PASSWORD=$([guid]::NewGuid().ToString('N'))" -Encoding ascii
}
Write-Host 'Local configuration ready. Keep .env private.'
