param(
    [string]$ProjectRoot = (Split-Path $PSScriptRoot -Parent),
    [string]$FrontendPath = (Join-Path (Split-Path $PSScriptRoot -Parent) 'frontend'),
    [int]$BackendPort = 8000,
    [int]$FrontendPort = 5173,
    [switch]$CheckOnly
)
. (Join-Path $PSScriptRoot 'common.ps1')
Assert-Frontend $FrontendPath
Assert-FreePort $FrontendPort
if ($BackendPort -eq $FrontendPort) { throw 'Backend và Frontend cần hai cổng khác nhau.' }
& (Join-Path $PSScriptRoot 'start_backend.ps1') -ProjectRoot $ProjectRoot -Port $BackendPort -CheckOnly
if ($CheckOnly) { Write-Host 'CheckOnly thành công; chưa khởi động dịch vụ.'; return }
$npm = (Get-Command npm.cmd).Source
$frontendProcess = $null
try {
    $frontendProcess = Start-Process -FilePath $npm -WorkingDirectory $FrontendPath -WindowStyle Hidden -PassThru -ArgumentList @('run','dev','--','--host','127.0.0.1','--port',"$FrontendPort",'--strictPort')
    Start-Sleep -Milliseconds 500
    if ($frontendProcess.HasExited) { throw 'Tiến trình Frontend đã kết thúc; chạy start_frontend.ps1 để xem lỗi.' }
    Write-Host "Frontend: http://127.0.0.1:$FrontendPort; Ctrl+C sẽ dừng Backend trước rồi dọn tiến trình Frontend do script tạo."
    & (Join-Path $PSScriptRoot 'start_backend.ps1') -ProjectRoot $ProjectRoot -Port $BackendPort
}
finally {
    if ($null -ne $frontendProcess -and -not $frontendProcess.HasExited) {
        # Chỉ dọn cây tiến trình do script này tạo, không tìm/kill theo tên hoặc cổng.
        & taskkill.exe /PID $frontendProcess.Id /T /F | Out-Null
    }
}
