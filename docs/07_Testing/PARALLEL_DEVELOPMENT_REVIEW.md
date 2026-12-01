---
title: "Rà soát phát triển song song Phase 1 và Phase 3"
type: testing
status: verified
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - testing
  - review
  - multi-agent
---

# Rà soát phát triển song song Phase 1 và Phase 3

Người lập: Claude Code, ngày 2026-12-01.
Phạm vi: đánh giá cách hai agent làm việc song song trên cùng một repository — Codex làm AI Engine
trên `feature/ai-engine`, Google Antigravity làm Frontend trên `feature/frontend` — và đề xuất
cách hợp nhất các nhật ký riêng.

---

## 1. Trạng thái Git thực tế

```
git branch -a -v
  feature/ai-engine  dcb4f7e  Mốc Phase 0: nền tảng dự án, tích hợp Graphify và nghiệm thu
* feature/frontend   dcb4f7e  Mốc Phase 0: nền tảng dự án, tích hợp Graphify và nghiệm thu
  main               dcb4f7e  Mốc Phase 0: nền tảng dự án, tích hợp Graphify và nghiệm thu

git worktree list
  D:/AI-EXAM                                          dcb4f7e [feature/frontend]
  C:/Users/LEGION/.codex/worktrees/ai-engine/AI-EXAM  dcb4f7e [feature/ai-engine]

git remote -v     → (rỗng, chưa có remote)
git stash list    → (rỗng)
```

Ba nhánh **đều đang trỏ vào cùng một commit `dcb4f7e`**. Nghĩa là toàn bộ thành quả Phase 1 và
Phase 3 hiện **chưa được commit** — chúng chỉ tồn tại dưới dạng thay đổi chưa lưu trong hai worktree.

| Worktree | Nhánh | File thay đổi (`M`) | File mới (`??`) |
| --- | --- | --- | --- |
| `C:\Users\LEGION\.codex\worktrees\ai-engine\AI-EXAM` | `feature/ai-engine` | 6 note kiến thức Phase 0 được mở rộng + `ai_engine/README.md` | 18 mô-đun `ai_engine/`, `tests/ai_engine/`, 11 tài liệu Phase 1, 11 note kiến thức mới, `ai_engine/models/` |
| `D:\AI-EXAM` | `feature/frontend` | `frontend/README.md` | Toàn bộ `frontend/` (49 tệp nguồn), 9 tài liệu Phase 3, 8 note kiến thức mới |

---

## 2. Đánh giá chất lượng phối hợp

### 2.1 Những gì hai agent đã làm đúng

| Tiêu chí | Đánh giá | Bằng chứng |
| --- | --- | --- |
| Ranh giới tệp | **Rất tốt** | Không có **một tệp nào** bị cả hai agent chạm vào. Codex chỉ động `ai_engine/`, `tests/ai_engine/` và tài liệu Phase 1; Antigravity chỉ động `frontend/` và tài liệu Phase 3 |
| Không sửa nhật ký chung | **Rất tốt** | `docs/06_Logs/BUGS.md`, `DECISIONS.md`, `CHANGELOG.md`, `HANDOFF.md`, `PROGRESS.md` của Phase 0 **không bị sửa** ở cả hai nhánh. Mỗi bên tạo nhật ký riêng có tiền tố `PHASE_1_` / `PHASE_3_` |
| Không sửa hợp đồng chung | **Rất tốt** | `docs/02_Architecture/API_CONTRACT.md` giữ nguyên ở cả hai worktree. Cả hai bên viết **đề xuất** riêng (`PHASE_1_CONTRACT_PROPOSALS.md`, `PHASE_3_CONTRACT_PROPOSALS.md`) và ghi rõ "chưa phải hợp đồng chính thức" |
| Tuân thủ worktree | **Rất tốt** | Đúng quy trình ở [[COLLABORATION_RULES]] dòng 32-43: mỗi agent một nhánh, một worktree, `.venv` riêng. Codex dùng `.venv` riêng có torch/CUDA; Antigravity dùng `node_modules` riêng |
| Không tự push | **Rất tốt** | Không có remote nào được tạo; không có commit nào được tạo tự động |
| Không lấn phase | **Rất tốt** | Codex không chạm `frontend/`; Antigravity không chạm `ai_engine/` hay `backend/`; không bên nào bắt đầu Phase 2 hoặc Phase 4 |
| Trung thực về giới hạn | **Rất tốt** | Cả hai đều có mục "chưa kiểm thử" rõ ràng. Codex: webcam/VFR/accuracy. Antigravity: Backend thật/WebSocket thật/PDF phía máy chủ |
| Ghi nhận lỗi của chính mình | **Rất tốt** | Codex ghi cả lượt 3 FAIL trước khi sửa fixture, không xoá lịch sử. Antigravity ghi `P3-OPEN-001` về bundle vượt ngưỡng dù bảng kết quả ghi "PASS" |

### 2.2 Rủi ro và khiếm khuyết của mô hình song song

#### PD-001 — Toàn bộ thành quả hai phase chưa được commit (Cao)

| Mục | Nội dung |
| --- | --- |
| Mức độ | **Cao** |
| Phase | 1 và 3 |
| Vị trí | Cả hai worktree, `git status` cho thấy mọi thứ ở trạng thái `??` hoặc `M` |
| Nguyên nhân | Cả hai agent tuân thủ quy tắc "không tự commit" trong `AGENTS.md`, chờ người phụ trách |
| Mức độ ảnh hưởng | Hàng nghìn dòng mã của hai phase **không có điểm khôi phục**. Một lệnh `git checkout` nhầm, một lần dọn worktree, hay một thao tác xoá là mất toàn bộ. Không thể `git diff` để review, không thể merge, không thể quay lại nếu Phase 2 làm hỏng |
| Cách tái hiện | `git -C D:/AI-EXAM status --short` và `git -C C:/Users/LEGION/.codex/worktrees/ai-engine/AI-EXAM status --short` |
| Đề xuất sửa | Người phụ trách tạo commit trên **từng nhánh riêng** trước khi làm bất cứ việc gì khác. Không merge vội — xem mục 4 |
| Agent chịu trách nhiệm | **Người phụ trách** (quy tắc hiện hành cấm AI tự commit) |

#### PD-002 — Hai nhánh cùng thêm note vào `docs/03_Knowledge/` (Trung bình)

| Mục | Nội dung |
| --- | --- |
| Mức độ | **Trung bình** |
| Phase | 1 và 3 |
| Vị trí | `docs/03_Knowledge/` |
| Nguyên nhân | Cả hai agent đều được giao "bổ sung note kiến thức", cùng đổ vào một thư mục |
| Mức độ ảnh hưởng | Không xung đột **nội dung** vì tên tệp khác nhau hoàn toàn (Codex: `AI_Pipeline`, `Bounding_Box`, `COCO_Dataset`, `Confidence_Score`, `FPS`, `IoU`, `Latency`, `Model_Evaluation`, `NMS`, `Temporal_Analysis`, `Video_Processing`; Antigravity: `React`, `TypeScript`, `Tailwind_CSS`, `Design_System`, `Frontend_Architecture`, `Mock_API`, `REST_API`, `WebSocket_Frontend`). Nhưng khi merge, Git sẽ gộp thư mục và **`validate_vault.py` có thể báo lỗi liên kết** nếu một note bên này link tới note chỉ tồn tại bên kia |
| Cách tái hiện | Merge thử hai nhánh vào một nhánh tích hợp rồi chạy `scripts/validate_vault.py` |
| Đề xuất sửa | Merge vào một nhánh tích hợp tạm, chạy `validate_vault.py` **trước** khi đưa vào `main`, sửa liên kết hỏng ở đó |
| Agent chịu trách nhiệm | Người thực hiện merge (đề xuất **Codex**, vì sở hữu phần lớn note) |

#### PD-003 — Sáu note kiến thức Phase 0 bị sửa trên nhánh ai-engine (Trung bình)

| Mục | Nội dung |
| --- | --- |
| Mức độ | **Trung bình** |
| Phase | 1 |
| Vị trí | `docs/03_Knowledge/{Computer_Vision, MediaPipe, Object_Detection, OpenCV, Pose_Estimation, YOLO}.md` — trạng thái `M` trong worktree `feature/ai-engine` |
| Nguyên nhân | Codex cập nhật các note kiến thức Phase 0 bằng hiểu biết thu được khi triển khai thật |
| Mức độ ảnh hưởng | Đây là tài sản **chung** của Phase 0, không phải tài liệu riêng Phase 1. Nếu Antigravity cũng sửa chúng thì sẽ xung đột thật. Lần này may mắn không trùng, nhưng quy tắc "không sửa nhật ký chung" đang được hiểu theo nghĩa hẹp (chỉ nhật ký) chứ không bao gồm note kiến thức |
| Cách tái hiện | `git -C <worktree-ai-engine> diff --stat docs/03_Knowledge/` |
| Đề xuất sửa | Làm rõ trong [[COLLABORATION_RULES]]: note kiến thức dùng chung cũng cần một owner tại mỗi thời điểm, hoặc chỉ được bổ sung thêm mục mới chứ không viết lại mục có sẵn |
| Agent chịu trách nhiệm | **ChatGPT** (chủ sở hữu quy tắc phối hợp) |

#### PD-004 — Worktree của Codex nằm ngoài thư mục dự án (Thấp)

| Mục | Nội dung |
| --- | --- |
| Mức độ | **Thấp** |
| Phase | 1 |
| Vị trí | `C:\Users\LEGION\.codex\worktrees\ai-engine\AI-EXAM` |
| Nguyên nhân | Công cụ quản lý worktree của Codex desktop tự chọn vị trí này; [[COLLABORATION_RULES]] dòng 42 cho phép |
| Mức độ ảnh hưởng | Người phụ trách dễ bỏ sót khi dọn dẹp hoặc sao lưu; tài liệu Phase 1 không nhìn thấy được từ Vault Obsidian đang mở ở `D:\AI-EXAM\docs` |
| Cách tái hiện | `git worktree list` |
| Đề xuất sửa | Ghi đường dẫn worktree vào [[HANDOFF]] khi bàn giao, hoặc chuyển worktree về `D:\AI-EXAM-ai-engine` cho cùng ổ đĩa với dự án |
| Agent chịu trách nhiệm | **Người phụ trách** |

#### PD-005 — Trạng thái "done" được ghi trước khi có review độc lập (Thấp)

| Mục | Nội dung |
| --- | --- |
| Mức độ | **Thấp** |
| Phase | 1 và 3 |
| Vị trí | `docs/05_Tasks/PHASE_1_TASKS.md` frontmatter `status: done`; [[PHASE_3_TASKS]] frontmatter `status: done` |
| Nguyên nhân | Mỗi agent tự đóng nhiệm vụ của mình sau khi tự kiểm thử |
| Mức độ ảnh hưởng | Lặp lại đúng vấn đề đã ghi nhận ở Phase 0 (`P2-03` trong [[PHASE_0_ACCEPTANCE_REPORT]]). [[COLLABORATION_RULES]] dòng 48 yêu cầu "task chưa có đủ bằng chứng không được done" và "không suy luận đồng thuận của AI chưa thực sự review" |
| Cách tái hiện | Đọc frontmatter hai tệp nêu trên |
| Đề xuất sửa | Thêm trạng thái trung gian `awaiting_review` giữa `in_progress` và `done`; chỉ owner review mới được chuyển sang `done` |
| Agent chịu trách nhiệm | **ChatGPT** (quy tắc), **Codex** và **Antigravity** (áp dụng) |

---

## 3. Đối chiếu khối lượng và bằng chứng của hai phase

| Tiêu chí | Phase 1 — Codex | Phase 3 — Antigravity |
| --- | --- | --- |
| Mã nguồn | 971 dòng / 16 mô-đun Python | 7 212 dòng / 49 tệp TS-TSX |
| Kiểm thử | 465 dòng / 9 tệp; **50 test** (47 logic + 3 smoke mô hình thật) | 20 test Vitest (3 tệp) + 2 spec Playwright |
| Kiểm thử người nghiệm thu chạy lại | 50 passed, 5.95s | 20/20 passed, 3.36s; typecheck + lint + build đều sạch |
| Bằng chứng "chạy thật" | YOLO thật trả `person` 0.90; Pose thật trả 33 landmark; benchmark 10 scenario có JSON thô | 8 trang render thật trên trình duyệt; 0 lỗi console; build production 869 kB |
| Tài liệu riêng | 11 tệp | 9 tệp |
| Note kiến thức mới | 11 | 8 |
| Đề xuất hợp đồng | Có, kèm mục "khoảng trống cần thống nhất" | Có, kèm 7 endpoint đề xuất và cảnh báo CORS |
| Tự công bố giới hạn | Có, chi tiết | Có, chi tiết |

Cả hai đạt chuẩn bằng chứng của dự án. Không bên nào báo cáo kiểm thử chưa chạy.

---

## 4. Đề xuất hợp nhất nhật ký riêng

Hiện có **ba bộ nhật ký song song**: Phase 0 (`BUGS`, `DECISIONS`, `CHANGELOG`, `DAILY_LOG`,
`HANDOFF`, `PROGRESS`), Phase 1 (`PHASE_1_*`) và Phase 3 (`PHASE_3_*`). Tình trạng này đúng cho
giai đoạn phát triển song song — nó chính là thứ đã ngăn hai agent giẫm chân nhau. Nhưng để lâu
sẽ khiến người đọc không biết đâu là trạng thái thật của dự án.

### Điều kiện bắt buộc trước khi hợp nhất

Theo yêu cầu "chỉ hợp nhất khi không còn agent chỉnh sửa đồng thời và đã kiểm tra trạng thái Git":

1. **Chưa đủ điều kiện hợp nhất ngay lúc này — đã xác minh là có agent đang làm việc.**
   Các tệp trong `frontend/` có dấu thời gian sửa đổi chỉ vài phút trước lượt kiểm tra, nghĩa là
   phiên của Antigravity vừa kết thúc hoặc còn đang chạy.
   Nghiêm trọng hơn: trong chính khoảng thời gian rà soát này (15:39 → 15:55), worktree
   `feature/ai-engine` xuất hiện thêm 11 tệp Backend mới — `backend/app/{ai_adapter, catalog, config,
   database, errors, models, repositories, schemas, services, websocket, worker}.py` — với dấu thời
   gian 15:49–15:53, kèm `.tools/phase2-baseline.json`. **Codex đang triển khai Backend Phase 2 ngay
   lúc rà soát.** Hợp nhất lúc này gần như chắc chắn sẽ gộp phải mã đang viết dở.
2. Phải xác nhận cả hai agent đã dừng, rồi `git status` ở cả hai worktree không còn thay đổi mới.
3. Phải có commit trên từng nhánh trước (PD-001).

### Trình tự hợp nhất đề xuất

| Bước | Việc | Ghi chú |
| --- | --- | --- |
| 1 | Người phụ trách commit `feature/ai-engine` và `feature/frontend` **riêng biệt** | Mỗi nhánh một mốc; chưa merge |
| 2 | Tạo nhánh tích hợp `integrate/phase-1-3` từ `main` | Không merge thẳng vào `main` |
| 3 | Merge `feature/ai-engine` rồi `feature/frontend` vào nhánh tích hợp | Xung đột dự kiến: **không có tệp trùng**, chỉ cần kiểm tra `docs/03_Knowledge/` sau khi gộp |
| 4 | Chạy `scripts/validate_vault.py` | Phải trả `errors: []` trước khi đi tiếp (PD-002) |
| 5 | Chạy lại cả ba bộ test trên nhánh tích hợp | `pytest` (Phase 0 + Phase 1), `npm run test`, `npm run build` |
| 6 | Hợp nhất nhật ký | Xem bảng dưới |
| 7 | Merge nhánh tích hợp vào `main` | Chỉ khi bước 4 và 5 đều sạch |

### Cách hợp nhất từng nhật ký

| Nhật ký chung | Cách gộp | Giữ lại tệp riêng? |
| --- | --- | --- |
| [[CHANGELOG]] | Thêm hai mục phiên bản mới: `0.1.0 — Phase 1 AI Engine` và `0.3.0 — Phase 3 Frontend`, mỗi mục tóm tắt và trỏ tới changelog riêng | **Có** — giữ `PHASE_1_CHANGELOG`, `PHASE_3_CHANGELOG` làm chi tiết |
| [[DECISIONS]] | Chuyển các quyết định **ảnh hưởng toàn dự án** lên bảng DEC chung, đánh số tiếp `DEC-010…`; ví dụ chọn MediaPipe 0.10.31 để tránh xung đột `cv2`, chọn Mock API làm mặc định | **Có** — quyết định nội bộ phase ở lại tệp riêng |
| [[BUGS]] | Chuyển các lỗi **còn mở và liên phase** lên bảng chung: `INT-001` (CORS), `P1R-001` (dropped_frames), `P3R-002` (path traversal). Đóng `COMPAT-001` vì Phase 1 đã giải quyết thật | **Có** |
| [[PROGRESS]] | Thêm hai dòng trạng thái phase với kết luận nghiệm thu và liên kết tới [[PHASE_1_REVIEW]], [[PHASE_3_REVIEW]] | Giữ `PHASE_1_PROGRESS`, [[PHASE_3_PROGRESS]] |
| [[HANDOFF]] | Viết một bản bàn giao hợp nhất cho Phase 2, dẫn [[INTEGRATION_GAP_ANALYSIS]] làm đầu vào chính | Giữ handoff riêng làm hồ sơ |
| [[DAILY_LOG]] | Thêm một mục ngày 2026-12-01 ghi hai phiên song song và lượt nghiệm thu này | — |
| [[KANBAN]], [[CURRENT_TASK]], [[COMPLETED_TASKS]] | Cập nhật sau khi merge xong, không trước | — |
| [[API_CONTRACT]] | **Chưa đổi.** Chỉ cập nhật sau khi ChatGPT và Codex duyệt hai tệp đề xuất | — |

Nguyên tắc chung: **nhật ký chung giữ cái liên phase, nhật ký riêng giữ chi tiết trong phase.**
Không sao chép toàn bộ nội dung lên bảng chung — sẽ tạo hai nguồn sự thật.

---

## 5. Khuyến nghị cho lần phát triển song song tiếp theo

1. Yêu cầu commit sau mỗi nhiệm vụ con, ngay trên nhánh riêng — không chờ đến cuối phase (PD-001).
2. Bổ sung trạng thái `awaiting_review` vào tập trạng thái task (PD-005).
3. Mở rộng quy tắc "không sửa tệp chung" để bao gồm `docs/03_Knowledge/` (PD-003).
4. Chốt quy ước phân trang và quy ước toạ độ **trước** khi hai bên viết code, không sau — đây là hai
   khoảng cách lớn nhất tìm thấy ở [[INTEGRATION_GAP_ANALYSIS]] và chúng phát sinh thuần tuý vì
   thiếu một lần thống nhất 5 phút.
5. Mỗi phase ghi đường dẫn worktree của mình vào bản bàn giao (PD-004).

---

## 6. Liên quan

[[PHASE_1_REVIEW]], [[PHASE_3_REVIEW]], [[INTEGRATION_GAP_ANALYSIS]],
[[COLLABORATION_RULES]], [[CHATGPT]], [[CODEX]], [[CLAUDE_CODE]], [[ANTIGRAVITY]],
[[HANDOFF]], [[DECISIONS]], [[BUGS]], [[PROGRESS]], [[CHANGELOG]], [[DAILY_LOG]],
[[PHASE_0_ACCEPTANCE_REPORT]], [[PHASE_0_FIX_TASKS]].
