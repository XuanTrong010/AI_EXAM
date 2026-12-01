#!/usr/bin/env bash
# Cài Graphify CLI cho một phiên làm việc mới (Claude Code Web, container, máy khác).
# Không sửa mã nguồn dự án, không build lại graph. Idempotent: chạy lại được nhiều lần.
#
#   bash scripts/setup_graphify.sh
#
# Sau khi chạy xong: graphify --version && graphify query "..."
set -euo pipefail

PKG="graphifyy"   # tên package trên PyPI của Graphify (hai chữ y)

log() { printf '[setup_graphify] %s\n' "$*"; }

# 1. Nếu CLI đã có thì không làm gì thêm.
if command -v graphify >/dev/null 2>&1; then
    log "graphify đã có sẵn: $(graphify --version 2>&1 | head -1)"
    exit 0
fi

export PATH="$HOME/.local/bin:$PATH"
if command -v graphify >/dev/null 2>&1; then
    log "graphify đã cài tại ~/.local/bin: $(graphify --version 2>&1 | head -1)"
    log 'Thêm vào shell: export PATH="$HOME/.local/bin:$PATH"'
    exit 0
fi

# 2. Cài bằng uv nếu có, nếu không thì pipx, cuối cùng là pip --user.
if command -v uv >/dev/null 2>&1; then
    log "cài $PKG bằng uv tool"
    uv tool install --upgrade "$PKG"
elif command -v pipx >/dev/null 2>&1; then
    log "cài $PKG bằng pipx"
    pipx install "$PKG"
else
    PY=""
    for cand in python3 python; do
        if command -v "$cand" >/dev/null 2>&1; then PY="$cand"; break; fi
    done
    if [ -z "$PY" ]; then
        log "LỖI: không tìm thấy Python. Graphify cần Python 3.11.5 - 3.14."
        exit 1
    fi
    log "cài $PKG bằng $PY -m pip --user"
    "$PY" -m pip install --user --upgrade "$PKG"
fi

# 3. Xác nhận.
if ! command -v graphify >/dev/null 2>&1; then
    log 'graphify chưa nằm trong PATH. Thêm: export PATH="$HOME/.local/bin:$PATH"'
    exit 1
fi
log "xong: $(graphify --version 2>&1 | head -1)"
log "graph đã commit sẵn tại graphify-out/graph.json — truy vấn được ngay."
log 'Thử: graphify query "Phase 0 đã hoàn thành những gì"'
