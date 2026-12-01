---
title: "Công việc khắc phục sau nghiệm thu Phase 0"
type: task-index
status: todo
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - task-index
  - phase-0
---

# Công việc khắc phục sau nghiệm thu Phase 0

Nguồn: [[PHASE_0_ACCEPTANCE_REPORT]] — kết luận **NO-GO có điều kiện** ngày 2026-12-01.
Người lập: Claude Code (vai trò rà soát độc lập). Người nhận: Codex, trừ FIX-01 thuộc người phụ trách.

Quy tắc áp dụng: đây là danh sách bàn giao, **không** phải nhiệm vụ đã được giao. Theo
`AGENTS.md:10` và [[PROJECT_SCOPE]], mỗi mục dưới đây chỉ được thực hiện khi người phụ trách giao
nhiệm vụ tương ứng. Không mục nào mở rộng phạm vi sang Phase 1.

Thứ tự ưu tiên: FIX-01 trước, vì FIX-02 và FIX-05 nên nằm trong cùng một mốc commit.

---

## FIX-01 — Tạo commit mốc đầu tiên trên `main` (P1, chặn GO)

**Người thực hiện:** người phụ trách dự án. Không phải AI — `AGENTS.md:15` cấm AI tự push, và
DEC-008 trong [[DECISIONS]] đã dành việc tạo mốc cho người phụ trách sau khi có review.
Review đó là [[PHASE_0_ACCEPTANCE_REPORT]], nên điều kiện chờ của DEC-008 đã hết.

**Vấn đề:** `git log` trả `your current branch 'main' does not have any commits yet`;
`git status --short` cho 15 mục đều `??`. Toàn bộ 103 file đang untracked.

**Ảnh hưởng:** không có mốc khôi phục; không thể `git diff` để review thay đổi về sau;
`git worktree add … main` trong [[COLLABORATION_RULES]] dòng 34 không thể chạy nên cơ chế
chống xung đột đa AI chưa khả dụng cho Phase 1.

**Việc cần làm:**
1. Xem lại `git status` và nội dung các file sắp đưa vào mốc.
2. Kiểm tra `git check-ignore` còn chặn đúng dữ liệu/bí mật (báo cáo nghiệm thu mục 6.3 đã xác nhận 13/13).
3. Quyết định có đưa `graphify-out/graph.json`, `GRAPH_REPORT.md`, `graph.html`, `manifest.json`
   vào mốc hay không — `.gitignore` dòng 55-61 hiện cho phép bốn file này đi theo repo để phiên
   Claude Code Web dùng lại được Knowledge Graph.
4. Tạo commit đầu tiên với thông điệp nêu rõ đây là mốc Phase 0.
5. Không tạo remote, không push nếu người phụ trách chưa muốn công khai repository.

**Tiêu chí nghiệm thu:**
- [ ] `git log --oneline` cho ít nhất một commit.
- [ ] `git status --short` không còn file dự án nào ở trạng thái untracked ngoài những mục bị ignore có chủ ý.
- [ ] `git worktree add ..\AI-EXAM-test -b tmp/verify main` chạy được, sau đó dọn worktree.
- [ ] Không có file bí mật, video, trọng số mô hình hoặc `.obsidian` nào bị track (`git ls-files` kiểm tra lại).

**Đóng tiêu chí:** A4 (trạng thái Git) và D7 (cơ chế hạn chế xung đột) trong báo cáo nghiệm thu.

---

## FIX-02 — Cập nhật FILE_MANIFEST cho khớp cây làm việc (P2)

**Người thực hiện:** Codex.

**Vấn đề:** [[FILE_MANIFEST]] liệt kê 89 mục và cả 89 mục đều tồn tại, nhưng cây làm việc hiện có
103 file dự án. 14 file chênh lệch đến từ phần tích hợp Graphify thực hiện **sau** khi Phase 0 được
bàn giao, không phải sai sót của bản bàn giao gốc.

**14 file cần bổ sung:**

```text
.graphifyignore
scripts/setup_graphify.sh
.claude/CLAUDE.md
.claude/settings.json
.claude/skills/graphify/.graphify_version
.claude/skills/graphify/SKILL.md
.claude/skills/graphify/references/add-watch.md
.claude/skills/graphify/references/exports.md
.claude/skills/graphify/references/extraction-spec.md
.claude/skills/graphify/references/github-and-merge.md
.claude/skills/graphify/references/hooks.md
.claude/skills/graphify/references/query.md
.claude/skills/graphify/references/transcribe.md
.claude/skills/graphify/references/update.md
```

**Gợi ý cách ghi:** tách một mục riêng trong [[FILE_MANIFEST]], ví dụ "Công cụ Knowledge Graph
(thêm sau bàn giao Phase 0)", để phần bàn giao gốc của Codex vẫn truy vết được nguyên trạng.
Cân nhắc ghi chú `graphify-out/` là đầu ra sinh tự động, không phải mã nguồn.

**Tiêu chí nghiệm thu:**
- [ ] Số mục trong [[FILE_MANIFEST]] khớp số file dự án thực tế.
- [ ] `scripts/validate_vault.py` vẫn trả `errors: []`.
- [ ] [[CHANGELOG]] ghi thêm một dòng cho lần cập nhật manifest này.

**Đóng tiêu chí:** E8 (đồng bộ Vault với repository).

---

## FIX-03 — Chốt hướng xử lý DEP-001 (P2)

**Người thực hiện:** Codex, theo đề xuất review của Claude Code.

**Vấn đề:** Starlette 1.10.0 phát `StarletteDeprecationWarning: Using 'httpx' with
'starlette.testclient' is deprecated; install 'httpx2' instead` từ `fastapi/testclient.py:1`.
Cảnh báo đã tái hiện ở **cả hai** môi trường trong phiên nghiệm thu (`.venv` của dự án và một venv
tái lập mới từ lock file), không có assertion nào thất bại.

**Vấn đề này không chặn nghiệm thu**: hợp đồng `/health` vẫn đúng và 2 test vẫn pass.
Nhưng cần một quyết định được ghi lại thay vì để mở vô thời hạn.

**Hai hướng, chọn một và ghi lý do vào [[DECISIONS]]:**
1. Giữ nguyên bộ pin hiện tại, ghi rõ trong [[BUGS]] rằng cảnh báo được chấp nhận có ý thức cho
   Phase 0 và sẽ xem lại khi nâng FastAPI/Starlette. Rẻ, không rủi ro.
2. Chuyển sang `httpx2` theo hướng dẫn chính thức của Starlette, cập nhật
   `requirements-dev.txt` + `requirements-lock.txt`, chạy lại `pytest` và `pip check`,
   đồng thời kiểm tra TestClient không đổi hành vi.

**Không được** làm: tắt cảnh báo bằng `filterwarnings` để báo cáo sạch mà không giải quyết gốc —
điều đó đi ngược `AGENTS.md:16` về việc không che giới hạn môi trường.

**Tiêu chí nghiệm thu:**
- [ ] [[DECISIONS]] có một mục DEC mới nêu hướng đã chọn và lý do.
- [ ] [[BUGS]] cập nhật trạng thái DEP-001 (đóng hoặc chấp nhận có điều kiện).
- [ ] Nếu chọn hướng 2: `pytest -q` và `pip check` chạy lại thành công, kết quả ghi vào [[TEST_RESULTS]].

---

## FIX-04 — Chỉnh lời văn nghiệm thu cho khớp thực tế quy trình (P2)

**Người thực hiện:** Codex.

**Vấn đề:** bốn tài liệu ghi nghiệm thu Phase 0 **đã đóng** — [[PROGRESS]] dòng 15,
[[HANDOFF]] dòng 50, [[CHANGELOG]] dòng 26, [[DAILY_LOG]] dòng 28 — trong khi
[[PHASE_0_REPORT]] dòng 106 và [[KANBAN]] dòng 15 lại ghi review độc lập **chưa được xác nhận**.
Tức là tự nghiệm thu được ghi là hoàn tất trước khi có review độc lập.

Nội dung kỹ thuật của các tài liệu này **không sai**; chỉ là trình tự quy trình bị mô tả lẫn.
[[COLLABORATION_RULES]] dòng 48 yêu cầu "không suy luận đồng thuận của AI chưa thực sự review",
và các tài liệu đã cẩn thận ghi "chưa có xác nhận Claude đã nhận việc" — nên đây là bất nhất
về mốc thời gian, không phải bịa kết quả.

**Việc cần làm:** cập nhật bốn tài liệu trên để nêu rằng review độc lập hoàn tất ngày 2026-12-01
với kết quả tại [[PHASE_0_ACCEPTANCE_REPORT]], và trạng thái nghiệm thu chính thức phụ thuộc
FIX-01. Cập nhật [[KANBAN]] chuyển mục "Claude Code review độc lập Phase 0" sang Hoàn thành.

**Tiêu chí nghiệm thu:**
- [ ] Không còn tài liệu nào mô tả review độc lập là chưa thực hiện.
- [ ] Trạng thái nghiệm thu chính thức được nêu kèm điều kiện FIX-01.
- [ ] `scripts/validate_vault.py` vẫn trả `errors: []`.

**Đóng tiêu chí:** B9 (mâu thuẫn giữa tài liệu).

---

## FIX-05 — Xin người phụ trách chốt phạm vi Streamlit và vai trò Gemini (P2)

**Người thực hiện:** ChatGPT (vai trò điều phối theo [[CHATGPT]]), kết quả ghi vào [[DECISIONS]].

**Vấn đề:** đề bài nghiệm thu yêu cầu kiểm tra hai hạng mục không tồn tại trong dự án:

| Hạng mục trong đề bài | Thực tế trong dự án |
| --- | --- |
| Khả năng triển khai Local Web bằng **Streamlit** ở phase sau | `grep` toàn repository: 0 kết quả cho `streamlit`. [[TECH_STACK]] dòng 15-16 và `frontend/README.md` chốt React + TypeScript + Tailwind |
| Tài liệu **GEMINI.md** | `grep` toàn repository: 0 kết quả cho `gemini`. Bốn vai trò AI đã khai báo là [[CHATGPT]], [[CODEX]], [[CLAUDE_CODE]], [[ANTIGRAVITY]] |

Hai hạng mục này được chấm **N/A** trong báo cáo nghiệm thu, không tính đạt và không tính trượt.
Nếu người phụ trách xác nhận chúng thuộc phạm vi, tiêu chí C6 và D3 phải được chấm lại và điểm
tổng sẽ thay đổi.

**Việc cần làm:**
1. Hỏi người phụ trách: Frontend là React như [[TECH_STACK]] đã chốt, hay bổ sung một giao diện
   Streamlit để thực nghiệm nhanh? Nếu bổ sung thì là thay thế hay song song, và thuộc phase nào.
2. Hỏi người phụ trách: Gemini có là một vai trò AI của dự án hay không. Nếu có, tạo note vai trò
   trong `docs/04_Agents/` kèm phạm vi file, và cập nhật [[COLLABORATION_RULES]].
3. Ghi quyết định vào [[DECISIONS]]; nếu phạm vi đổi, ghi đề xuất vào [[BACKLOG]] và cập nhật
   [[TECH_STACK]] / [[ROADMAP]] theo đúng quy trình thay đổi phạm vi ở [[PROJECT_SCOPE]] dòng 28-30.

**Không được** tự thêm Streamlit hoặc GEMINI.md trước khi có quyết định — đó là thay đổi phạm vi.

**Tiêu chí nghiệm thu:**
- [ ] [[DECISIONS]] có mục ghi rõ hai hạng mục này thuộc hay không thuộc phạm vi dự án.
- [ ] Nếu thuộc phạm vi: có task mới trong `05_Tasks/` với owner và phase xác định.

---

## FIX-06 — Các mục P3, không chặn gì (P3)

**Người thực hiện:** Codex, khi có thời gian rảnh giữa các nhiệm vụ.

| Mục | Việc | Tiêu chí |
| --- | --- | --- |
| P3-01 | Nâng pip trong `.venv` (hiện 24.0) | `pip --version` mới hơn; `pytest -q` và `pip check` vẫn sạch; `requirements-lock.txt` không đổi |
| P3-02 | Chạy lại `/graphify .` sau khi tài liệu thay đổi nhiều | `graphify diagnose multigraph` giảm số cạnh treo; `graphify path "FR-00…" "get_health()"` tìm được đường đi |
| P3-03 | Thêm `.env.example` | File tồn tại, chỉ chứa tên biến và giá trị giả, không chứa giá trị thật; `.gitignore:20` đã có ngoại lệ sẵn |
| P3-04 | Nếu FIX-05 kết luận có Gemini: tạo `docs/04_Agents/GEMINI.md` theo mẫu 4 note vai trò hiện có | Note có frontmatter đủ trường, khai báo phạm vi file, `validate_vault.py` sạch |

---

## Trạng thái tổng hợp

| ID | Mức | Người thực hiện | Tiêu chí nghiệm thu được đóng |
| --- | --- | --- | --- |
| FIX-01 | P1 | Người phụ trách | A4, D7 |
| FIX-02 | P2 | Codex | E8 |
| FIX-03 | P2 | Codex | — (đóng DEP-001) |
| FIX-04 | P2 | Codex | B9 |
| FIX-05 | P2 | ChatGPT | — (xác định lại C6, D3) |
| FIX-06 | P3 | Codex | — |

Sau khi FIX-01, FIX-02 và FIX-04 hoàn tất, bốn tiêu chí PARTIAL được đóng và không còn lỗi P0/P1:
nghiệm thu Phase 0 chuyển sang **GO**. Khi đó cập nhật [[PROGRESS]] và [[CURRENT_TASK]],
rồi chờ nhiệm vụ Phase 1 từ người phụ trách theo [[ROADMAP]].

Liên quan: [[PHASE_0_ACCEPTANCE_REPORT]], [[BACKLOG]], [[BUGS]], [[DECISIONS]], [[HANDOFF]],
[[COLLABORATION_RULES]], [[TASK_TEMPLATE]].
