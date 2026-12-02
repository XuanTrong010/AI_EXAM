# Hàm dùng chung; không đổi ExecutionPolicy, PATH hoặc quyền camera.
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$OutputEncoding = [System.Text.UTF8Encoding]::new($false)
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)

function Get-ProjectPython([string]$ProjectRoot) {
    $candidate = Join-Path $ProjectRoot '.venv\Scripts\python.exe'
    if (-not (Test-Path -LiteralPath $candidate -PathType Leaf)) {
        throw 'Chưa có .venv Python 3.11. Chạy scripts/setup.ps1 hoặc làm theo README.'
    }
    return $candidate
}

function Assert-FreePort([int]$Port) {
    if ($Port -lt 1024 -or $Port -gt 65535) { throw 'Cổng cần trong 1024..65535.' }
    $listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $Port)
    try { $listener.Start() }
    catch { throw "Cổng $Port không khả dụng; chọn cổng khác, không tự dừng tiến trình lạ." }
    finally { $listener.Stop() }
}

function Assert-Frontend([string]$FrontendPath) {
    if (-not (Test-Path -LiteralPath (Join-Path $FrontendPath 'package.json') -PathType Leaf)) {
        throw 'Checkout này chưa có mã Frontend. Truyền -FrontendPath tới worktree Frontend đã có package.json; không tự copy/merge UI.'
    }
    if (-not (Get-Command node -ErrorAction SilentlyContinue) -or -not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) {
        throw 'Thiếu Node.js/npm.cmd; cài thủ công từ nguồn Node.js chính thức.'
    }
    if (-not (Test-Path -LiteralPath (Join-Path $FrontendPath 'node_modules\.bin\vite.cmd'))) {
        throw 'Chưa cài dependencies Frontend. Owner Frontend cần chạy npm.cmd ci tại checkout tương ứng.'
    }
}
