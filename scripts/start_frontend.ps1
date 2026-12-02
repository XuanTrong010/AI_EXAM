param(
    [string]$FrontendPath = (Join-Path (Split-Path $PSScriptRoot -Parent) 'frontend'),
    [int]$Port = 5173,
    [switch]$CheckOnly
)
. (Join-Path $PSScriptRoot 'common.ps1')
Assert-Frontend $FrontendPath
Assert-FreePort $Port
Write-Host "Frontend: http://127.0.0.1:$Port | Ctrl+C để dừng. Script không đổi Mock/Live Mode."
if (-not $CheckOnly) {
    Push-Location -LiteralPath $FrontendPath
    try {
        npm.cmd run dev -- --host 127.0.0.1 --port $Port --strictPort
        if ($LASTEXITCODE -ne 0) { throw 'Frontend kết thúc với lỗi.' }
    }
    finally { Pop-Location }
}
