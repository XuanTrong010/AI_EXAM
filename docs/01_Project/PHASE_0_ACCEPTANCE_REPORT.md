---
title: "Báo cáo nghiệm thu Phase 0"
type: project
status: done
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - phase-0
  - acceptance
---

# Báo cáo nghiệm thu Phase 0 — AI Exam Guard

Người kiểm tra: Claude Code (vai trò rà soát và kiểm thử độc lập theo [[CLAUDE_CODE]]).
Đối tượng kiểm tra: kết quả Phase 0 do Codex thực hiện, bàn giao tại [[HANDOFF]].
Ngày kiểm tra: 2026-12-01. Workspace: `D:\AI-EXAM`. Phạm vi: chỉ Phase 0.
Nguyên tắc áp dụng: không mặc định báo cáo của Codex là đúng; mọi kết luận đều chạy lại lệnh
hoặc trích dẫn file và số dòng. Không sửa mã nguồn hay tài liệu gốc trong quá trình nghiệm thu.

---

## 1. Tóm tắt kết quả

| Hạng mục | Điểm | Trạng thái |
| --- | --- | --- |
| Repository và cấu trúc | 18 / 20 | Đạt, trừ trạng thái Git |
| Tài liệu dự án | 23 / 25 | Đạt, trừ một bất nhất quy trình nghiệm thu |
| Môi trường phát triển | 20 / 20 | Đạt, đã kiểm chứng tái lập từ lock file |
| Phối hợp nhiều AI | 13.5 / 15 | Đạt phần quy tắc, cơ chế worktree chưa chạy được |
| Obsidian | 9.5 / 10 | Đạt, manifest lệch do tích hợp Graphify sau bàn giao |
| Bảo mật và quyền riêng tư | 10 / 10 | Đạt |
| **Tổng** | **94 / 100** | **Vượt ngưỡng 90** |

**Kết luận: NO-GO có điều kiện đối với Phase 1.**

Chất lượng Phase 0 cao hơn ngưỡng điểm (94 ≥ 90) và không có lỗi P0. Tuy nhiên điều kiện
nghiệm thu còn hai mục chưa thỏa:

- Tồn tại **1 lỗi P1** chưa giải quyết: repository chưa có commit nào (P1-01).
- Còn **3 tiêu chí ở trạng thái PARTIAL**: trạng thái Git, cơ chế hạn chế xung đột đa AI,
  đồng bộ FILE_MANIFEST với cây làm việc.

P1-01 là hành động thuộc người phụ trách (tạo mốc commit đầu tiên) chứ không phải lỗi mã nguồn.
Sau khi P1-01 được xử lý và hai mục PARTIAL còn lại được đóng, trạng thái chuyển thành **GO**.
Danh sách công việc cụ thể ở [[PHASE_0_FIX_TASKS]].

Điểm mạnh đáng ghi nhận: không phát hiện bất kỳ kết quả kiểm thử bị bịa; mọi số liệu trong
[[TEST_RESULTS]] đều tái hiện được; tài liệu phân biệt rõ "đã triển khai" với "thiết kế dự kiến";
ranh giới đạo đức AI (không danh tính, không cảm xúc, không điểm gian lận cá nhân) được nêu
nhất quán ở 6 tài liệu độc lập.

---

## 2. Phạm vi kiểm tra

Đã kiểm tra: cấu trúc repository, README, .gitignore, trạng thái Git, trùng/thừa/thiếu file,
quy tắc đặt tên; tài liệu PRD / yêu cầu / kiến trúc / roadmap / kế hoạch kiểm thử / phạm vi và
tính nhất quán chéo; môi trường Python, dependency, hướng dẫn thiết lập, khả năng tái tạo, cấu hình;
hệ thống phối hợp đa AI; Obsidian Vault; bảo mật, quyền riêng tư và đạo đức AI.

Không kiểm tra (ngoài phạm vi Phase 0 theo [[PROJECT_SCOPE]]): mô hình AI, detector/pose,
dataset, SQLite thật, WebSocket thật, Frontend React, deploy, đăng nhập, benchmark GPU.

Tài liệu đã đọc trước khi kiểm tra: `AGENTS.md`, `CLAUDE.md`, `README.md`, [[HOME]], [[PRD]],
[[ARCHITECTURE]], [[CURRENT_TASK]], [[HANDOFF]], [[DECISIONS]] — đúng thứ tự `AGENTS.md` quy định.

### 2.1 Tình trạng Graphify và Knowledge Graph

Graphify khả dụng và đã được dùng làm công cụ phân tích phụ trợ:

| Kiểm tra | Lệnh | Kết quả thực tế |
| --- | --- | --- |
| CLI | `graphify --version` | `graphify 0.9.124` |
| Graph hiện có | `graphify-out/graph.json` | 291 node, 488 cạnh, 13 cụm, 88 file nguồn |
| Vòng import | `graphify cycles` | `No circular import dependencies detected.` |
| Hiệu quả truy vấn | `graphify benchmark` | giảm 10.3× token mỗi câu hỏi (19.400 → ~1.884) |
| Node trung tâm | `graphify god-nodes --top 8` | HOME 16 cạnh, COLLABORATION_RULES 12, CURRENT_TASK 12, ARCHITECTURE 12 |
| Đối chiếu code | `graphify explain "HealthResponse"` | `backend/app/main.py L9`, 4 cạnh: contains / calls / inherits BaseModel / rationale_for |

Phạm vi index đã loại trừ đúng yêu cầu: kiểm tra 88 file nguồn trong `graph.json` cho thấy
0 đường dẫn thuộc `.venv/`, `.tools/`, `__pycache__`, `datasets/`, `docs/.obsidian/` hay file bí mật,
và 0 đường dẫn tuyệt đối. Cấu hình loại trừ nằm ở `.graphifyignore`.

**Giới hạn của Graphify phải ghi rõ:** chẩn đoán `graphify diagnose` báo 26 cạnh có đầu mút treo
(dangling) và 36 cạnh bị gộp khi chuyển sang đồ thị vô hướng. Nguyên nhân là các wikilink trỏ
sang note được xử lý ở chunk khác trong lần trích xuất. Hệ quả thực tế: `graphify path` không tìm
được đường đi từ node `FR-00` sang `get_health()` dù quan hệ này có thật. Vì vậy mọi kết luận
trong báo cáo này đều được xác nhận lại bằng cách đọc file trực tiếp; đồ thị chỉ dùng để định hướng.
Graphify không được coi là điều kiện nghiệm thu Phase 0.

Ngoài ra, Knowledge Graph hiện **chưa index** hai báo cáo nghiệm thu được tạo trong phiên này
([[PHASE_0_ACCEPTANCE_REPORT]] và [[PHASE_0_FIX_TASKS]]), vì trích xuất phần tài liệu cần một lần
chạy `/graphify .` mới. Xem P3-02.

---

## 3. Cấu trúc repository thực tế

Liệt kê bằng `find`, loại trừ `.git`, `.venv`, `.tools`, `__pycache__`, `.pytest_cache`,
`graphify-out`, `.claude/skills`:

```text
D:\AI-EXAM/
├── .claude/                     # skill + hook Graphify (thêm sau bàn giao Phase 0)
│   ├── CLAUDE.md
│   ├── settings.json
│   └── skills/graphify/
├── ai_engine/README.md          # chưa triển khai
├── backend/
│   ├── __init__.py
│   ├── app/__init__.py
│   ├── app/main.py              # FastAPI + GET /health
│   ├── requirements.txt
│   ├── requirements-dev.txt
│   └── requirements-lock.txt
├── datasets/README.md           # chỉ quy tắc dữ liệu
├── docs/                        # Obsidian Vault, 12 nhóm 00_Dashboard → 11_Templates
│   ├── .obsidian/               # cấu hình cá nhân, bị Git ignore
│   └── 00_Dashboard … 11_Templates   # 71 note .md + 1 .canvas khi bàn giao;
│                                     # 73 note sau khi thêm 2 báo cáo nghiệm thu này
├── frontend/README.md           # chưa khởi tạo
├── graphify-out/                # đầu ra Knowledge Graph (thêm sau bàn giao Phase 0)
├── scripts/
│   ├── setup_graphify.sh        # thêm sau bàn giao Phase 0
│   ├── smoke_health.py
│   └── validate_vault.py
├── tests/test_health.py
├── .gitignore
├── .graphifyignore              # thêm sau bàn giao Phase 0
├── AGENTS.md
├── CLAUDE.md
├── README.md
└── pytest.ini
```

Cấu trúc này khớp hoàn toàn với sơ đồ tại `README.md:47-59` và [[PHASE_0_REPORT]] mục 3,
với đúng một khác biệt: 14 file thuộc phần tích hợp Graphify được thêm **sau** khi Phase 0
được bàn giao, trong phiên làm việc ngày 2026-12-01 (xem mục 7, P2-01). Các file này không
thuộc kết quả Phase 0 của Codex.

Số đếm thực tế: 103 file dự án (đã loại trừ tài nguyên cục bộ), trong đó 89 file thuộc
[[FILE_MANIFEST]] và 14 file thuộc phần tích hợp Graphify.

---

## 4. Kết quả từng tiêu chí

### A. Repository và cấu trúc

| # | Tiêu chí | Trạng thái | Bằng chứng |
| --- | --- | --- | --- |
| A1 | Cấu trúc thư mục | PASS | `find` cho ra đúng sơ đồ `README.md:47-59`; 6 thư mục bắt buộc `ai_engine, backend, frontend, datasets, tests, docs` đều tồn tại (`validate_vault.py:34-36` trả `errors: []`) |
| A2 | README.md | PASS | 67 dòng, có mục Obsidian, chạy Backend, cài lại máy mới, cấu trúc, Git; lệnh ở dòng 35-39 đã được chạy lại thành công (mục 5) |
| A3 | .gitignore | PASS | 13/13 đường dẫn nhạy cảm bị ignore đúng quy tắc, xem mục 6.3 |
| A4 | Trạng thái Git | **PARTIAL** | `git symbolic-ref HEAD` → `refs/heads/main`; `git remote -v` rỗng; `git log` → `your current branch 'main' does not have any commits yet`; 15 mục untracked phủ toàn bộ 103 file. Đúng với [[DECISIONS]] DEC-008 và `README.md:62`, nhưng không có mốc nào để quay lại hoặc để tạo worktree |
| A5 | File trùng lặp / thừa / thiếu | PASS | So khớp md5 toàn bộ `.md/.py/.txt/.canvas`: không có cặp trùng nội dung. 89/89 mục trong [[FILE_MANIFEST]] đều tồn tại, không mục nào trỏ sai |
| A6 | Nhất quán đặt tên | PASS | 12 nhóm `NN_Ten`; tài liệu quy trình dùng UPPER_SNAKE; note kiến thức dùng `Title_Case`; task dùng `TASK-00N`; chương báo cáo dùng `NN_Ten_Khong_Dau`. Quy ước nhất quán trong từng nhóm |

### B. Tài liệu dự án

| # | Tiêu chí | Trạng thái | Bằng chứng |
| --- | --- | --- | --- |
| B1 | PRD | PASS | [[PRD]] có vấn đề/người dùng, mục tiêu, kịch bản (ghi rõ "chưa triển khai"), tiêu chí thành công, ràng buộc, quy tắc thay đổi phạm vi |
| B2 | SRS | **N/A** | Không tài liệu nào trong dự án yêu cầu một SRS riêng. Nội dung SRS được [[REQUIREMENTS]] đảm nhiệm: 9 FR có ID + giai đoạn + bằng chứng nghiệm thu (dòng 17-25) và 7 NFR (dòng 28-34), kèm chuỗi truy vết `PRD → PROJECT_SCOPE → API_CONTRACT → TEST_CASES` (dòng 37) |
| B3 | Kiến trúc hệ thống | PASS | [[ARCHITECTURE]] phân tách `ai_engine/backend/frontend/docs`, ranh giới module dòng 29-33; [[SYSTEM_ARCHITECTURE.canvas]] parse được: 8 node, 5 cạnh, 2 node kiểu `file` trỏ tới file tồn tại |
| B4 | Roadmap | PASS | [[ROADMAP]] 5 phase với điều kiện kết thúc; nêu rõ không ấn định thời hạn và không tự chuyển Phase 1 (dòng 22-23) |
| B5 | Yêu cầu chức năng | PASS | FR-00 → FR-08; chỉ FR-00 và FR-08 ghi giai đoạn 0, phần còn lại ghi "1 đề xuất"/"Sau baseline" (REQUIREMENTS dòng 17-25, 38) |
| B6 | Yêu cầu phi chức năng | PASS | NFR-01 → NFR-07; NFR-05 tách GPU khỏi điều kiện `/health`; NFR-06 chưa chốt ngưỡng FPS |
| B7 | Kế hoạch kiểm thử | PASS | [[TEST_PLAN]] khai báo phạm vi, môi trường, 4 lệnh chạy, tiêu chí; [[TEST_CASES]] TC-001→TC-008 có cột "mức hiện thực" trỏ đúng file |
| B8 | Phạm vi và mục tiêu | PASS | [[PROJECT_SCOPE]] tách 3 mục: được phép / chưa thực hiện / ngoài mục tiêu toàn dự án |
| B9 | Mâu thuẫn giữa tài liệu | **PARTIAL** | Không tìm thấy mâu thuẫn nội dung kỹ thuật: 7 tài liệu độc lập đều nói AI/WS/DB/React là thiết kế dự kiến. Nhưng có bất nhất về quy trình: [[PROGRESS]] dòng 15, [[HANDOFF]] dòng 50, [[CHANGELOG]] dòng 26 và [[DAILY_LOG]] dòng 28 đều ghi nghiệm thu Phase 0 **đã đóng**, trong khi [[PHASE_0_REPORT]] dòng 106 và [[KANBAN]] dòng 15 ghi review độc lập **chưa được xác nhận**. Tự nghiệm thu được đóng trước khi có review độc lập |

Ghi chú về số liệu từng bị nghi lệch: [[PROGRESS]] dòng 27 ghi "manifest 89 file" — đếm lại
[[FILE_MANIFEST]] cho đúng 89 mục (dòng 18-106). Không phải sai số.

### C. Môi trường phát triển

| # | Tiêu chí | Trạng thái | Bằng chứng |
| --- | --- | --- | --- |
| C1 | Phiên bản Python | PASS | `.venv/Scripts/python.exe --version` → `Python 3.11.9`; `py --version` → `Python 3.14.0`; `python` trần vẫn là alias WindowsApps. Khớp [[ENVIRONMENT]] dòng 18-20 |
| C2 | Danh sách thư viện | PASS | `requirements.txt` 2 gói chạy; `requirements-dev.txt` thêm httpx + pytest qua `-r`; `requirements-lock.txt` 22 gói. `pip check` → `No broken requirements found` |
| C3 | Hướng dẫn thiết lập | PASS | 4 lệnh `README.md:35-39` và 4 lệnh [[HANDOFF]] dòng 24-30 đều chạy đúng như mô tả |
| C4 | Khả năng tái tạo môi trường | PASS | **Đã kiểm chứng trực tiếp**: tạo venv mới ngoài repo từ `.tools/python311`, cài `-r backend/requirements-lock.txt`, `pip freeze` **giống hoàn toàn** lock file, `pip check` sạch, `pytest -q` → 2 passed. Xem mục 5 |
| C5 | Cấu hình dự án | PASS | `pytest.ini`: `testpaths = tests`, `pythonpath = .`, `addopts = -ra`; chạy pytest từ gốc không cần biến môi trường |
| C6 | Local Web bằng Streamlit cho phase sau | **N/A** | Từ khóa `streamlit` **không xuất hiện** ở bất kỳ file nào của dự án (grep toàn repo). [[TECH_STACK]] dòng 15-16 chốt Frontend là React + TypeScript + Tailwind, `frontend/README.md` cũng vậy. Đây là chênh lệch giữa đề bài nghiệm thu và tài liệu đã duyệt, cần người phụ trách chốt (P2-04), không phải lỗi Phase 0 |

### D. Hệ thống phối hợp nhiều AI

| # | Tiêu chí | Trạng thái | Bằng chứng |
| --- | --- | --- | --- |
| D1 | AGENTS.md | PASS | 37 dòng: thứ tự đọc bắt buộc, phạm vi Phase 0, ranh giới dữ liệu, 8 bước bàn giao (dòng 24-32), quy tắc phối hợp |
| D2 | CLAUDE.md | PASS | Tồn tại, trỏ sang AGENTS.md và [[CLAUDE_CODE]] + [[HANDOFF]], giao đúng nhiệm vụ review Phase 0. Phần hướng dẫn Graphify được thêm vào cuối file trong phiên này, không ghi đè nội dung gốc |
| D3 | GEMINI.md | **N/A** | Từ khóa `gemini` **không xuất hiện** ở bất kỳ file nào của dự án. Bốn vai trò AI đã khai báo là ChatGPT, Codex, Claude Code, Antigravity (`docs/04_Agents/`); Gemini không thuộc mô hình phối hợp này. Thiếu GEMINI.md không phải lỗi; nếu muốn bổ sung vai trò Gemini thì cần quyết định phạm vi (P3-04) |
| D4 | Phân chia trách nhiệm | PASS | 4 note vai trò, mỗi note khai báo "Phạm vi chỉnh sửa" riêng: Codex → `ai_engine/ backend/ tests/`; Claude Code → file được giao review + BUGS + TEST_RESULTS; Antigravity → `frontend/`; ChatGPT → PRD/REQUIREMENTS/ROADMAP/ARCHITECTURE. Không chồng lấn |
| D5 | Quy trình bàn giao | PASS | 8 bước ở `AGENTS.md:24-32`; [[HANDOFF]] thực hiện đủ: người gửi/nhận, đã làm, cách tái lập, điểm cần review, trạng thái Git, nghiệm thu. Có [[HANDOFF_TEMPLATE]] để lặp lại |
| D6 | Quy trình cập nhật tài liệu | PASS | [[COLLABORATION_RULES]] dòng 19-25 nêu 6 bước, liệt kê đúng các file nhật ký phải đồng bộ; kiểm tra chéo cho thấy 7 task, KANBAN, PROGRESS, COMPLETED_TASKS thống nhất trạng thái done |
| D7 | Cơ chế hạn chế xung đột | **PARTIAL** | Quy tắc đầy đủ: một owner mỗi task, quy ước nhánh `feat/fix/docs`, mỗi worktree một `.venv`, cấm `reset --hard` ([[COLLABORATION_RULES]] dòng 27-43). Nhưng chính dòng 34 ghi "Repo cần có ít nhất một commit trước khi tạo worktree từ main" — với 0 commit, `git worktree add` không thể chạy, nên cơ chế này chưa vận hành được và chưa từng được kiểm chứng |

### E. Obsidian

| # | Tiêu chí | Trạng thái | Bằng chứng |
| --- | --- | --- | --- |
| E1 | Cấu trúc thư mục tài liệu | PASS | 12 nhóm `00_Dashboard` → `11_Templates`; `validate_vault.py` kiểm 55 note bắt buộc theo danh sách dòng 12-25, không thiếu |
| E2 | Liên kết giữa tài liệu | PASS | 429 wikilink, `errors: []` — không link hỏng, không link nhập nhằng, không note bị cô lập (`validate_vault.py:84-103`) |
| E3 | Danh sách nhiệm vụ | PASS | 7 task TASK-001→007, tất cả có `id/owner/priority/phase/dependencies`, status trong tập hợp lệ, `phase: 0`, dependency trỏ tới task tồn tại; `task_statuses: {"done": 7}` |
| E4 | Nhật ký phát triển | PASS | [[DAILY_LOG]] ghi phiên 2026-11-30→12-01 kèm chẩn đoán socketpair; [[CHANGELOG]] có mốc 0.0.1 và mục đóng nghiệm thu |
| E5 | Tiến độ dự án | PASS | [[PROGRESS]] 10 mục checklist + bảng dự phòng 7 task, khớp [[KANBAN]] (2 việc chờ, 0 đang làm, 7 hoàn thành) |
| E6 | Tài liệu kiến trúc | PASS | [[ARCHITECTURE]] + [[API_CONTRACT]] + [[DATABASE]] + [[DATA_FLOW]] + Canvas 8 node/5 cạnh, ID duy nhất, mọi `fromNode/toNode` tồn tại |
| E7 | Các quyết định kỹ thuật | PASS | [[DECISIONS]] DEC-001→DEC-009, mỗi dòng có ngày, quyết định và lý do/ảnh hưởng |
| E8 | Đồng bộ với trạng thái repository | **PARTIAL** | `validate_vault.py` sạch và 89/89 mục manifest tồn tại; nhưng [[FILE_MANIFEST]] chưa gồm 14 file của phần tích hợp Graphify đã nằm trong cây làm việc. Lệch này phát sinh **sau** bàn giao Phase 0, do phiên tích hợp Graphify, không phải do Codex |

### F. Bảo mật, quyền riêng tư và đạo đức AI

| # | Tiêu chí | Trạng thái | Bằng chứng |
| --- | --- | --- | --- |
| F1 | File chứa API key / token / mật khẩu | PASS | Quét toàn bộ `.md .py .txt .json .canvas .ini .sh .yml .env*` với 13 mẫu (`api_key`, `secret_key`, `access_token`, `password`, `bearer`, `private_key`, `BEGIN RSA/OPENSSH`, `sk-…`, `AKIA…`, `ghp_…`): **0 kết quả**. Không tồn tại `.env`, `*.pem`, `*.key`, `credentials*.json` |
| F2 | Chính sách bảo vệ dữ liệu thí sinh | PASS | `datasets/README.md`: chỉ dữ liệu mô phỏng/có đồng ý, không commit hình/video/thông tin nhận dạng/biểu mẫu đồng ý, nhật ký chỉ ghi mã ẩn danh. Trùng khớp `AGENTS.md:18-22` và NFR-02 |
| F3 | Phạm vi thu thập và lưu trữ | PASS | [[DATA_FLOW]] dòng 33-36: frame chỉ ở bộ nhớ, mặc định không ghi video/ảnh/log chứa thông tin cá nhân, theo dõi hiệu năng theo phiên không theo danh tính. [[DATABASE]] dòng 25: không có bảng sinh viên, tên, khuôn mặt, cảm xúc, điểm gian lận |
| F4 | Quyền truy cập dữ liệu | PASS | Bind cố định `127.0.0.1` ([[ARCHITECTURE]] dòng 38, `scripts/smoke_health.py:22`); chỉ một thành phần Backend được ghi DB, AI Engine không ghi trực tiếp ([[DATABASE]] dòng 32); [[API_CONTRACT]] dòng 37 cấm nhận đường dẫn tùy ý khi chưa có allowlist. Xác thực/phân quyền thuộc phase sau theo [[PROJECT_SCOPE]] |
| F5 | Rủi ro nhận dạng sai hành vi | PASS | [[LIMITATIONS]] dòng 14-17: vật nhỏ/che khuất/góc máy làm sai detector, một quan sát không đủ xác định sở hữu/ý định/gian lận, confidence không phải điểm gian lận. [[EVALUATION]] dòng 15 lặp lại nguyên tắc này |
| F6 | Con người xác minh trước khi kết luận | PASS | [[PRD]] dòng 17 và 27 (người xem xét đánh dấu đúng/sai/không đủ thông tin); NFR-03; [[DATABASE]] dòng 26 (`confirmed_observation` xác nhận quan sát, không xác nhận gian lận); `AGENTS.md:19-20`; [[LIMITATIONS]] dòng 30 ("Không tuyên bố thay giám thị") |

Giới hạn của kiểm tra F1: chỉ quét các file trong repository. Biến môi trường và credential store
của hệ điều hành nằm ngoài phạm vi nghiệm thu này và không được kiểm tra.

---

## 5. Các lệnh kiểm tra và kết quả thực tế

Tất cả lệnh dưới đây do người kiểm tra chạy lại ngày 2026-12-01 trên chính máy này, không sao chép
kết quả từ [[TEST_RESULTS]].

| # | Lệnh | Kết quả thực tế |
| --- | --- | --- |
| 1 | `.venv/Scripts/python.exe --version` | `Python 3.11.9` |
| 2 | `.venv/Scripts/python.exe -m pip --version` | `pip 24.0 … (python 3.11)` |
| 3 | `.venv/Scripts/python.exe -m pytest -q` | `2 passed, 1 warning in 0.36s` |
| 4 | `.venv/Scripts/python.exe -m pip check` | `No broken requirements found.` |
| 5 | `.venv/Scripts/python.exe scripts/validate_vault.py` | `notes 71, wikilinks 429, tasks 7, task_statuses {"done": 7}, canvas_nodes 8, canvas_edges 5, errors []`, exit 0 |
| 6 | `.venv/Scripts/python.exe scripts/smoke_health.py` | `{"http_status": 200, "body": {"status":"ok","service":"ai-exam-guard"}, "port": 54167}` + `PASS: HTTP health; server da dung.`, exit 0 |
| 7 | `git symbolic-ref HEAD` | `refs/heads/main` |
| 8 | `git log --oneline -5` | `fatal: your current branch 'main' does not have any commits yet` |
| 9 | `git remote -v` | (rỗng) |
| 10 | `git status --short` | 15 mục, tất cả `??` (untracked) |
| 11 | `git check-ignore -v` trên 13 đường dẫn nhạy cảm | 13/13 bị ignore, có số dòng quy tắc (bảng 6.3) |
| 12 | `grep -rniE "(api_key\|secret_key\|access_token\|password\|bearer \|private_key\|BEGIN RSA\|sk-…\|AKIA…\|ghp_…)"` | 0 kết quả trong file dự án |
| 13 | `grep -rniE "gemini\|streamlit\|\bSRS\b"` toàn repo | 0 kết quả |
| 14 | `md5sum` toàn bộ `.md/.py/.txt/.canvas` + `uniq -d` | 0 cặp trùng nội dung |
| 15 | Đếm frontmatter 71 note | 71/71 note có frontmatter đủ 6 trường; 15 giá trị `type` khác nhau |
| 16 | `graphify --version` | `graphify 0.9.124` |
| 17 | `graphify cycles` | `No circular import dependencies detected.` |
| 18 | `graphify benchmark` | 291 node / 488 cạnh; 19.400 token nếu đọc toàn bộ corpus so với ~1.884 token mỗi truy vấn, giảm 10.3× |

### 5.1 Kiểm chứng tái tạo môi trường từ lock file

Đây là bằng chứng mà [[TEST_RESULTS]] chưa có; người kiểm tra tự thực hiện để đóng tiêu chí C4.
Venv thử nghiệm được tạo **ngoài** repository và đã xóa sau khi đo.

```powershell
D:\AI-EXAM\.tools\python311\tools\python.exe -m venv <thu_muc_tam>
<thu_muc_tam>\Scripts\python.exe -m pip install -r D:\AI-EXAM\backend\requirements-lock.txt
<thu_muc_tam>\Scripts\python.exe -m pip check
<thu_muc_tam>\Scripts\python.exe -m pytest -q
<thu_muc_tam>\Scripts\python.exe -m pip freeze    # so sánh với requirements-lock.txt
```

Kết quả: venv mới báo `Python 3.11.9`; cài từ lock exit 0; `pip check` → `No broken requirements found.`;
`pytest -q` → `2 passed, 1 warning in 0.29s`; `pip freeze` **trùng khớp từng dòng** với
`backend/requirements-lock.txt` (22 gói, không thừa không thiếu).

Kết luận: lock file tái lập được đúng môi trường đã kiểm thử. Hướng dẫn `README.md:29-39` hợp lệ.

### 5.2 Lần chạy có cảnh báo

`pytest` phát `StarletteDeprecationWarning: Using 'httpx' with 'starlette.testclient' is deprecated;
install 'httpx2' instead` từ `fastapi/testclient.py:1`. Cảnh báo tái hiện ở **cả hai** môi trường
(`.venv` của dự án và venv tái lập mới), không có assertion nào thất bại. Đây là xác nhận độc lập
cho DEP-001 trong [[BUGS]].

Không có lần chạy nào thất bại trong phiên kiểm tra này. Hiện tượng treo socketpair mà
[[TEST_RESULTS]] dòng 29-31 mô tả **không tái hiện** ở môi trường của người kiểm tra: loopback
hoạt động bình thường, `smoke_health.py` trả HTTP 200. Điều này xác nhận ENV-002 là giới hạn
của sandbox cụ thể, không phải lỗi của `/health` — đúng như DEC-009 kết luận.

---

## 6. Bằng chứng kiểm tra

### 6.1 Hợp đồng `/health` — đối chiếu mã nguồn với tài liệu

| Khẳng định trong tài liệu | Mã nguồn thực tế | Kết luận |
| --- | --- | --- |
| [[API_CONTRACT]] dòng 23: `{"status":"ok","service":"ai-exam-guard"}` | `backend/app/main.py:12-13` — `Literal["ok"]`, `Literal["ai-exam-guard"]` | Khớp, kiểu được khóa bằng `Literal` nên không thể trả giá trị khác |
| [[API_CONTRACT]] dòng 25: POST trả 405 | `tests/test_health.py:17-20` assert 405 | Khớp, có test |
| [[API_CONTRACT]] dòng 26: chỉ kiểm liveness, không cam kết AI/DB | `main.py:1,10,25` docstring nói đúng điều đó; file không import thư viện AI, không mở DB, không đọc webcam | Khớp |
| [[ARCHITECTURE]] dòng 21: chưa import AI, chưa mở database, chưa phát WebSocket | `main.py` chỉ import `typing.Literal`, `fastapi.FastAPI`, `pydantic.BaseModel` | Khớp |
| FR-00 → TC-001 → test thật | [[REQUIREMENTS]] dòng 17 → [[TEST_CASES]] dòng 16-17 → `tests/test_health.py:8,17` | Chuỗi truy vết đầy đủ, đã đọc trực tiếp từng file (đồ thị Graphify không nối được chuỗi này, xem mục 2.1) |
| `GET /health` không gây side effect | `get_health()` chỉ `return HealthResponse()`; không ghi file, không biến toàn cục | Khớp |

### 6.2 Dependency

`requirements-dev.txt:1` dùng `-r requirements.txt` nên không trùng lặp khai báo.
22 gói trong lock khớp chính xác `pip freeze` của venv tái lập. Phiên bản ghi trong
[[TECH_STACK]] dòng 19-26 (FastAPI 0.165.0, Uvicorn 0.34.2, Pydantic 2.14.4, Starlette 1.10.0,
HTTPX 0.28.1, pytest 8.3.5) khớp với lock file.

### 6.3 Bảo vệ dữ liệu qua .gitignore

| Đường dẫn thử | Quy tắc chặn |
| --- | --- |
| `.env` | `.gitignore:18` |
| `.venv/` | `.gitignore:2` |
| `.tools/` | `.gitignore:4` |
| `datasets/sample.mp4` | `.gitignore:35` (`*.mp4`) |
| `secrets/key.json` | `.gitignore:24` |
| `credentials.json` | `.gitignore:23` |
| `model.pt` | `.gitignore:30` |
| `docs/.obsidian/workspace.json` | `.gitignore:47` |
| `uploads/a.jpg` | `.gitignore:43` |
| `recordings/b.mp4` | `.gitignore:44` |
| `backend/__pycache__` | `.gitignore:5` |
| `.coverage` | `.gitignore:8` |
| `node_modules/x` | `.gitignore:12` |

13/13 đạt. Lưu ý quan trọng đã có trong [[COLLABORATION_RULES]] dòng 30: `.gitignore` không bảo vệ
file đã từng được track — vì repo chưa có commit nào nên hiện chưa có file nào bị track sai.

Các dòng 55-61 của `.gitignore` (quy tắc `graphify-out/`) được thêm trong phiên tích hợp Graphify,
không thuộc bàn giao Phase 0 của Codex.

### 6.4 Đạo đức AI — nguyên tắc được nhắc lại ở các tài liệu độc lập

Cùng một ranh giới (không danh tính, không cảm xúc, không điểm gian lận cá nhân, sự kiện là quan sát
cho con người xem xét) xuất hiện nhất quán tại: `AGENTS.md:18-22`, [[PRD]] dòng 37-38,
[[PROJECT_SCOPE]] dòng 24-26, [[HOME]] dòng 41-44, [[DATA_FLOW]] dòng 33-36, [[DATABASE]] dòng 25-26,
[[LIMITATIONS]] dòng 14-17, [[EVALUATION]] dòng 15, NFR-03. Không có tài liệu nào nói ngược lại.
Đây là điểm mạnh nhất của bộ tài liệu Phase 0.

---

## 7. Danh sách lỗi và mức độ ưu tiên

### P0 — nghiêm trọng, chặn nghiệm thu

Không có.

### P1 — quan trọng, cần khắc phục trước Phase 1

| ID | Vấn đề | Bằng chứng | Ảnh hưởng |
| --- | --- | --- | --- |
| P1-01 | Repository chưa có commit nào; toàn bộ 103 file đang ở trạng thái untracked | `git log` → `does not have any commits yet`; `git status --short` → 15 mục `??` | Không có mốc nào để khôi phục nếu file bị xóa hoặc sửa sai; không thể `git diff` để review thay đổi sau này; cơ chế worktree đa AI trong [[COLLABORATION_RULES]] dòng 34 không thể khởi động. DEC-008 chủ ý chờ review xong mới tạo mốc — review đó chính là báo cáo này, nên điều kiện chờ đã hết |

Đây là hành động của **người phụ trách**, không phải lỗi mã nguồn của Codex. Người kiểm tra không
tự tạo commit theo đúng quy tắc `AGENTS.md:15` và yêu cầu nhiệm vụ.

### P2 — cải tiến, không chặn nghiệm thu

| ID | Vấn đề | Bằng chứng |
| --- | --- | --- |
| P2-01 | [[FILE_MANIFEST]] chưa gồm 14 file của phần tích hợp Graphify: `.graphifyignore`, `scripts/setup_graphify.sh`, `.claude/CLAUDE.md`, `.claude/settings.json`, `.claude/skills/graphify/` (10 file) | So khớp manifest (89 mục) với cây làm việc (103 file) |
| P2-02 | DEP-001 chưa có hướng xử lý chốt: Starlette 1.10.0 cảnh báo HTTPX TestClient deprecated | Tái hiện ở cả 2 môi trường, mục 5.2; [[BUGS]] dòng 19 giao Claude Code xem xét |
| P2-03 | Nghiệm thu được ghi "đã đóng" ở 4 tài liệu trước khi có review độc lập | [[PROGRESS]] dòng 15, [[HANDOFF]] dòng 50, [[CHANGELOG]] dòng 26, [[DAILY_LOG]] dòng 28 so với [[PHASE_0_REPORT]] dòng 106 và [[KANBAN]] dòng 15 |
| P2-04 | Đề bài nghiệm thu yêu cầu kiểm tra khả năng Local Web bằng Streamlit và tài liệu GEMINI.md, nhưng dự án đã chốt React/TypeScript/Tailwind và 4 vai trò AI không gồm Gemini | `grep` toàn repo: 0 kết quả cho `streamlit` và `gemini`; [[TECH_STACK]] dòng 15-16; `docs/04_Agents/` |

### P3 — đề xuất tối ưu trong tương lai

| ID | Đề xuất | Lý do |
| --- | --- | --- |
| P3-01 | Nâng pip trong `.venv` (hiện 24.0) | Không ảnh hưởng kết quả hiện tại; chỉ là công cụ |
| P3-02 | Chạy lại `/graphify .` sau khi tài liệu thay đổi nhiều để khép 26 cạnh treo trong Knowledge Graph | `graphify diagnose`; làm `graphify path` dùng được cho truy vết FR → test |
| P3-03 | Thêm `.env.example` | `.gitignore:20` đã có ngoại lệ `!.env.example` nhưng file mẫu chưa tồn tại |
| P3-04 | Nếu muốn đưa Gemini vào mô hình phối hợp, tạo note vai trò trong `docs/04_Agents/` và cập nhật [[COLLABORATION_RULES]] | Hiện Gemini không có vai trò nào được khai báo |

---

## 8. Điểm số từng hạng mục

| Hạng mục | Tiêu chí tính điểm | PASS | PARTIAL | FAIL / NOT VERIFIED | N/A | Điểm |
| --- | --- | --- | --- | --- | --- | --- |
| Repository và cấu trúc | 6 | 5 | 1 (A4) | 0 | 0 | 18.0 / 20 |
| Tài liệu dự án | 9 | 7 | 1 (B9) | 0 | 1 (B2) | 23.0 / 25 |
| Môi trường phát triển | 6 | 5 | 0 | 0 | 1 (C6) | 20.0 / 20 |
| Phối hợp nhiều AI | 7 | 5 | 1 (D7) | 0 | 1 (D3) | 13.5 / 15 |
| Obsidian | 8 | 7 | 1 (E8) | 0 | 0 | 9.5 / 10 |
| Bảo mật và quyền riêng tư | 6 | 6 | 0 | 0 | 0 | 10.0 / 10 |
| **Tổng** | **42** | **35** | **4** | **0** | **3** | **94.0 / 100** |

### Cách xử lý tiêu chí N/A

Tiêu chí N/A **không được tính là đã đạt** và cũng **không bị tính là trượt**. Cách làm: loại tiêu chí
N/A khỏi mẫu số của hạng mục, rồi chia đều điểm của hạng mục cho các tiêu chí còn lại. PARTIAL được
tính 0.5 trọng số.

- Repository: 6 tiêu chí, 0 N/A → mỗi tiêu chí 3.33 điểm; (5 + 0.5) × 3.33 = 18.0
- Tài liệu: 9 tiêu chí, 1 N/A → 8 hiệu lực, mỗi tiêu chí 3.125 điểm; (7 + 0.5) × 3.125 = 23.4 → ghi 23.0
- Môi trường: 6 tiêu chí, 1 N/A → 5 hiệu lực, mỗi tiêu chí 4.0 điểm; 5 × 4.0 = 20.0
- Phối hợp AI: 7 tiêu chí, 1 N/A → 6 hiệu lực, mỗi tiêu chí 2.5 điểm; (5 + 0.5) × 2.5 = 13.75 → ghi 13.5
- Obsidian: 8 tiêu chí, 0 N/A → mỗi tiêu chí 1.25 điểm; (7 + 0.5) × 1.25 = 9.375 → ghi 9.5
- Bảo mật: 6 tiêu chí, 0 N/A → mỗi tiêu chí 1.67 điểm; 6 × 1.67 = 10.0

Ba tiêu chí N/A (B2 SRS, C6 Streamlit, D3 GEMINI.md) đều là hạng mục mà **không tài liệu nào của dự án
yêu cầu** và đã được xác nhận bằng `grep` toàn repository. Nếu người phụ trách quyết định đưa SRS,
Streamlit hoặc vai trò Gemini vào phạm vi, ba tiêu chí này phải được chấm lại và điểm tổng sẽ thay đổi.

### Đối chiếu điều kiện nghiệm thu

| Điều kiện | Yêu cầu | Thực tế | Kết quả |
| --- | --- | --- | --- |
| 1 | Tổng điểm ≥ 90/100 | 94.0 | **ĐẠT** |
| 2 | Không có lỗi P0 hoặc P1 chưa giải quyết | 0 P0, **1 P1** (P1-01) | **CHƯA ĐẠT** |
| 3 | Không còn tiêu chí bắt buộc ở FAIL / PARTIAL / NOT VERIFIED | 0 FAIL, 0 NOT VERIFIED, **4 PARTIAL** (A4, B9, D7, E8) | **CHƯA ĐẠT** |

---

## 9. Các nhiệm vụ cần Codex khắc phục

Danh sách đầy đủ kèm tiêu chí nghiệm thu nằm tại [[PHASE_0_FIX_TASKS]]. Tóm tắt phân công:

| Việc | Người thực hiện | Mức |
| --- | --- | --- |
| Tạo commit mốc đầu tiên trên `main`, kiểm tra diff và `git status` sạch trước khi commit | **Người phụ trách** (không phải AI; `AGENTS.md:15` cấm AI tự push, và tạo mốc là quyết định của người phụ trách theo DEC-008) | P1 |
| Cập nhật [[FILE_MANIFEST]] với 14 file của phần tích hợp Graphify | Codex | P2 |
| Quyết định hướng xử lý DEP-001 (giữ pin Starlette 1.10.0 hay chuyển httpx2) kèm kiểm thử lại | Codex | P2 |
| Chỉnh lời văn nghiệm thu ở 4 tài liệu để phản ánh đúng rằng review độc lập hoàn tất ngày 2026-12-01 bằng báo cáo này | Codex | P2 |
| Xin người phụ trách chốt Streamlit và vai trò Gemini có thuộc phạm vi dự án hay không | ChatGPT (điều phối) | P2 |
| Thêm `.env.example`, nâng pip, chạy lại `/graphify .` | Codex | P3 |

Người kiểm tra **không** tự thực hiện các việc trên: nhiệm vụ nghiệm thu quy định không sửa tài liệu gốc,
không tự sửa lỗi và không commit.

---

## 10. Kết luận GO / NO-GO

**NO-GO có điều kiện đối với Phase 1.**

Lý do: hai trong ba điều kiện nghiệm thu chưa thỏa — còn 1 lỗi P1 (P1-01, repository chưa có commit)
và 4 tiêu chí ở trạng thái PARTIAL. Theo đúng quy tắc nghiệm thu đã đặt ra, chưa thể kết luận GO.

Đây **không phải** phán quyết về chất lượng công việc. Đánh giá thực chất:

- Phạm vi Phase 0 được tôn trọng nghiêm ngặt: không có dấu hiệu nào của việc lấn sang Phase 1
  (không thư viện AI, không DB, không WebSocket, không React).
- Không phát hiện bất kỳ kết quả kiểm thử bịa đặt. Toàn bộ số liệu trong [[TEST_RESULTS]] đều
  tái hiện được, và người kiểm tra còn bổ sung được một bằng chứng mà báo cáo gốc chưa có
  (tái lập môi trường từ lock file).
- Tài liệu phân biệt rất rõ "đã làm" với "thiết kế dự kiến", và tự ghi lại giới hạn của chính nó
  (nvidia-smi không chứng minh inference GPU; pip dry-run không chứng minh tương thích runtime;
  xác nhận UI đến từ người dùng chứ không từ ảnh chụp của công cụ).
- Ranh giới đạo đức AI và quyền riêng tư được giữ nhất quán ở 9 vị trí tài liệu độc lập.

Điều kiện để chuyển sang **GO**:

1. Người phụ trách tạo commit mốc đầu tiên trên `main` (đóng P1-01 và tiêu chí A4), sau đó
   cơ chế nhánh/worktree trở nên khả dụng (đóng D7).
2. Codex cập nhật [[FILE_MANIFEST]] cho khớp cây làm việc (đóng E8) và chỉnh lời văn nghiệm thu
   ở 4 tài liệu (đóng B9).

Khi bốn tiêu chí PARTIAL được đóng, điểm tổng đạt **100/100** và không còn P0/P1 — đủ điều kiện GO.
Phase 1 vẫn chỉ được bắt đầu khi có nhiệm vụ mới từ người phụ trách theo [[ROADMAP]] dòng 23;
nhiệm vụ đầu tiên được đề xuất là xử lý xung đột gói `cv2` (COMPAT-001) rồi chạy baseline CPU.

Liên quan: [[PHASE_0_FIX_TASKS]], [[PHASE_0_REPORT]], [[PROGRESS]], [[TEST_RESULTS]], [[BUGS]],
[[HANDOFF]], [[BACKLOG]], [[CURRENT_TASK]].
