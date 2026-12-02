param(
    [string]$ProjectRoot = (Split-Path $PSScriptRoot -Parent),
    [int]$Port = 8000,
    [switch]$CheckOnly
)
. (Join-Path $PSScriptRoot 'common.ps1')
$python = Get-ProjectPython $ProjectRoot
Assert-FreePort $Port
Push-Location -LiteralPath $ProjectRoot
try {
    $configInfo = @(& $python -X utf8 -c 'from backend.app.config import AppConfig, ROOT; import fastapi, sqlalchemy, uvicorn; print(ROOT); print(AppConfig.from_env().webcam_enabled)')
    if ($LASTEXITCODE -ne 0) { throw 'Thiếu dependency hoặc cấu hình sai; chạy check_environment.ps1.' }
    Write-Host "Gốc cấu hình Backend: $($configInfo[0])"
    Write-Host "AEG_WEBCAM_ENABLED hiệu lực: $($configInfo[1]); ưu tiên biến tiến trình > .env > mặc định."
    Write-Host "Backend: http://127.0.0.1:$Port | Swagger: http://127.0.0.1:$Port/docs"
    Write-Host 'Một process, localhost. Ctrl+C để dừng và chờ worker đóng nguồn; startup không bật camera.'
    if (-not $CheckOnly) {
        & $python -X utf8 -m uvicorn backend.app.main:app --host 127.0.0.1 --port $Port --workers 1 --no-access-log --ws-max-size 1024
        if ($LASTEXITCODE -ne 0) { throw 'Backend kết thúc với lỗi; kiểm tra log không chứa dữ liệu nhạy cảm.' }
    }
}
finally { Pop-Location }
