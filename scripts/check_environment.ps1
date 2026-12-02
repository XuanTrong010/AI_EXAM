param(
    [string]$ProjectRoot = (Split-Path $PSScriptRoot -Parent),
    [string]$FrontendPath = '',
    [switch]$Hardware
)
. (Join-Path $PSScriptRoot 'common.ps1')
$python = Get-ProjectPython $ProjectRoot
Push-Location -LiteralPath $ProjectRoot
try {
    $arguments = @('-X', 'utf8', '-m', 'backend.environment')
    if ($FrontendPath) { $arguments += @('--frontend-path', $FrontendPath) }
    if ($Hardware) { $arguments += '--hardware' }
    & $python @arguments
    if ($LASTEXITCODE -ne 0) { throw 'Môi trường chưa sẵn sàng; xem problems phía trên.' }
    if (Get-Command node -ErrorAction SilentlyContinue) { node --version }
    else { Write-Warning 'Node.js chưa có; Backend vẫn có thể chạy, Frontend chưa chạy được.' }
    if (Get-Command npm.cmd -ErrorAction SilentlyContinue) { npm.cmd --version }
}
finally { Pop-Location }
