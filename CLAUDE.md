# Hướng dẫn Claude Code

Đọc và tuân thủ `AGENTS.md` cùng các tài liệu bắt buộc tại đó.
Đọc `docs/04_Agents/CLAUDE_CODE.md` và `docs/06_Logs/HANDOFF.md` trước khi nhận việc.
Nhiệm vụ kế tiếp là rà soát Phase 0: kiểm tra `/health`, dependency, liên kết Vault,
Canvas, quy tắc dữ liệu và khả năng tái lập. Chưa được thực hiện AI Engine hay Frontend.
Chỉ sửa lỗi trong phạm vi review đã giao; các đề xuất mở rộng ghi vào BACKLOG.
Thực thi kiểm thử, ghi bằng chứng, cập nhật các nhật ký bắt buộc; không tự push.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- When graphify-out/graph.json exists, run `graphify query "<question>"` before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. Read raw files only for lines the graph or an earlier read already located. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.

## Hướng dẫn sử dụng Graphify (bổ sung, không thay thế mục trên)

Graphify biến mã nguồn và tài liệu của dự án thành một Knowledge Graph truy vấn được.
Đã cài đặt: `graphifyy` (uv tool), skill tại `.claude/skills/graphify/`, đầu ra tại `graphify-out/`.

### Lệnh thường dùng

| Việc cần làm | Lệnh |
| --- | --- |
| Hỏi về codebase/tài liệu (thay cho grep đầu tiên) | `graphify query "câu hỏi"` |
| Xem quan hệ giữa hai khái niệm | `graphify path "A" "B"` |
| Giải thích một node và lân cận | `graphify explain "khái niệm"` |
| In nguyên văn một mục Markdown | `graphify section "Tên heading"` |
| Các node trung tâm (hub kiến trúc) | `graphify god-nodes --top 10` |
| Tìm node bị ảnh hưởng khi sửa X | `graphify affected "X"` |
| Phát hiện vòng import | `graphify cycles` |
| Cập nhật graph sau khi sửa code (AST, không gọi LLM) | `graphify update .` |
| Dựng lại graph đầy đủ (gồm cả tài liệu) | `/graphify .` trong Claude Code |
| Mở graph tương tác | mở `graphify-out/graph.html` |

Mặc định `--budget 2000` token cho `query`; nâng `--budget` khi kết quả bị cắt.

### Phạm vi index

`.graphifyignore` ở gốc dự án giới hạn Graphify chỉ đọc mã nguồn và tài liệu kỹ thuật.
Đã loại trừ: `.venv/`, `.tools/`, cache/build, `.env` và mọi khóa/credential,
video và trọng số mô hình, `datasets/` cùng dữ liệu cá nhân của thí sinh
(`uploads/`, `recordings/`, `exports/`, `*.csv`, `*.db`…), và `docs/.obsidian/`.
Khi thêm nguồn dữ liệu mới, cập nhật `.graphifyignore` trước khi chạy lại graph.

### Quy ước Git

`.gitignore` chỉ commit `graphify-out/graph.json`, `GRAPH_REPORT.md`, `graph.html`,
`manifest.json`, `.graphify_labels.json`. Các file cache và `.graphify_python`,
`.graphify_root` chứa đường dẫn máy cục bộ nên không được commit.

### Dùng lại Graphify ở phiên Claude Code Web / máy khác

Skill và cấu hình hook đã nằm trong repo (`.claude/`), nhưng CLI thì không.
Ở phiên mới chạy một trong hai cách sau rồi tiếp tục làm việc:

```bash
bash scripts/setup_graphify.sh      # Linux/macOS, container Claude Code Web
```

```powershell
uv tool install graphifyy; uv tool update-shell   # Windows
```

Sau khi cài: `graphify --version` để xác nhận, rồi `graphify query "..."`.
`graphify-out/graph.json` đã có trong repo nên truy vấn được ngay mà không cần build lại;
chỉ chạy `graphify update .` khi mã nguồn đã thay đổi, hoặc `/graphify .` khi tài liệu đổi nhiều.
Nếu CLI chưa được cài, các hook `graphify hook-guard` trong `.claude/settings.json`
sẽ báo lỗi "command not found" nhưng không chặn công cụ — cài CLI là hết.
