param(
    [string]$ProjectRoot = (Split-Path $PSScriptRoot -Parent),
    [switch]$InstallAI,
    [ValidateSet('cpu', 'cu128')][string]$TorchIndex = 'cpu',
    [switch]$CheckOnly
)
. (Join-Path $PSScriptRoot 'common.ps1')
Push-Location -LiteralPath $ProjectRoot
try {
    $python = Join-Path $ProjectRoot '.venv\Scripts\python.exe'
    if ($CheckOnly) {
        if (Test-Path -LiteralPath $python) { & $python --version }
        else { Write-Host 'Sẽ cần py -3.11 và tạo .venv; CheckOnly không cài đặt.' }
        Write-Host 'Nguồn package: PyPI HTTPS và index PyTorch chính thức; không tải model trong script này.'
        return
    }
    if (-not (Test-Path -LiteralPath $python)) {
        if (-not (Get-Command py -ErrorAction SilentlyContinue)) { throw 'Thiếu py launcher; cài Python 3.11 x64 chính thức trước.' }
        py -3.11 -m venv .venv
        if ($LASTEXITCODE -ne 0) { throw 'Không tạo được venv Python 3.11.' }
    }
    $version = & $python -c 'import sys; print(str(sys.version_info.major)+chr(46)+str(sys.version_info.minor))'
    if ($version -ne '3.11') { throw 'Môi trường cần Python 3.11, không ghi đè venv khác phiên bản.' }
    if ($InstallAI) {
        & $python -m pip install 'torch==2.7.1' 'torchvision==0.22.1' --index-url "https://download.pytorch.org/whl/$TorchIndex"
        if ($LASTEXITCODE -ne 0) { throw 'Cài PyTorch thất bại.' }
        & $python -m pip install -r ai_engine/requirements.txt
        if ($LASTEXITCODE -ne 0) { throw 'Cài dependencies AI thất bại.' }
    }
    & $python -m pip install -r backend/requirements-lock.txt
    if ($LASTEXITCODE -ne 0) { throw 'Cài dependencies Backend thất bại.' }
    & $python -m pip check
    if ($LASTEXITCODE -ne 0) { throw 'Dependency conflict; không tiếp tục chạy ứng dụng.' }
    Write-Host 'Đã kiểm tra bộ cài. Model cần lệnh download_models riêng có chủ động; script không bật camera.'
}
finally { Pop-Location }
