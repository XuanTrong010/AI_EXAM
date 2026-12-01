---
title: "Nghiệm thu độc lập Phase 3 — Frontend"
type: testing
status: verified
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - testing
  - phase-3
  - review
---

# Nghiệm thu độc lập Phase 3 — Frontend

Người kiểm tra: Claude Code (rà soát và kiểm thử độc lập).
Đối tượng: Frontend do Google Antigravity thực hiện trên nhánh `feature/frontend`.
Ngày kiểm tra: 2026-12-01. Worktree: `D:\AI-EXAM` (đang checkout `feature/frontend`).

Người kiểm tra đã **tự chạy ứng dụng và thao tác trực tiếp trên trình duyệt**, không chỉ đọc mã
và không dùng báo cáo của Antigravity thay cho kiểm thử. Không sửa bất kỳ tệp nào trong `frontend/`.

---

## 1. Kết luận

**CONDITIONAL PASS.**

Frontend Phase 3 là ứng dụng React hoàn chỉnh, chạy thật, 8 trang đều hoạt động, kiểm thử tự động
đầy đủ và build production thành công. Toàn bộ số liệu trong [[PHASE_3_RESULTS]] tái hiện chính xác.
Ranh giới đạo đức được tôn trọng rất chặt: không có bảng xếp hạng, không có điểm gian lận, mọi dữ
liệu mô phỏng đều có nhãn, trang Analytics từ chối bịa số liệu thực nghiệm.

Điều kiện kèm theo (không chặn đóng Phase 3, phải xử lý trước Phase 4):
- **P3R-001 (Medium)** — từ vựng mô hình và thiết bị trong giao diện không khớp AI Engine thật.
- **P3R-002 (Medium)** — chặn path traversal chỉ ở phía client.
- **P3R-003 (Low)** — bundle JS vượt ngưỡng cảnh báo (Antigravity đã tự ghi nhận là `P3-OPEN-001`).

Theo đúng yêu cầu nghiệm thu: **việc chưa kết nối Backend thật KHÔNG bị tính là lỗi của Phase 3**,
vì Mock API hoạt động đúng phạm vi đã thống nhất và được gắn nhãn rõ ràng ở mọi màn hình.

---

## 2. Kiểm thử đã chạy lại (bằng chứng trực tiếp)

| # | Lệnh / thao tác | Kết quả thực tế của người kiểm tra | Antigravity báo cáo | Đối chiếu |
| --- | --- | --- | --- | --- |
| 1 | `npm run typecheck` (`tsc --noEmit`) | Không có đầu ra, exit 0 → **0 lỗi** | PASS, 0 lỗi | Khớp |
| 2 | `npm run lint` (`eslint .`) | Không có đầu ra, exit 0 → **0 lỗi, 0 cảnh báo** | PASS | Khớp |
| 3 | `npm run test` (`vitest run`) | **3 test files, 20/20 passed**, 3.36s | 20/20 passed, 2.99s | **Khớp chính xác** |
| 4 | `npm run build` (`tsc -b && vite build`) | PASS, 2850 module, **242ms**; `index.html` 0.76 kB; CSS **44.64 kB / 8.12 kB gzip**; JS **869.76 kB / 250.65 kB gzip** | Cùng các con số, 235ms | **Khớp đến từng kB** |
| 5 | `node --version` / `npm --version` | v26.13.0 / 11.20.0 | Giống | Khớp |
| 6 | Chạy dev server thật và duyệt bằng trình duyệt | 8/8 trang render, 0 lỗi console | 2/2 spec Playwright PASS | Khớp (xem mục 3) |
| 7 | `scripts/validate_vault.py` sau khi thêm tài liệu Phase 3 | `errors: []` | 90 note, 693 wikilink, 0 lỗi | Khớp |

Build phát một cảnh báo: `Some chunks are larger than 500 kB after minification`. Antigravity **đã**
ghi nhận cảnh báo này là `P3-OPEN-001` trong [[PHASE_3_BUGS]], nên không phải che giấu — xem P3R-003.

---

## 3. Kiểm thử giao diện trực tiếp trên trình duyệt

Người kiểm tra chạy `npm run dev` và thao tác thật trên từng màn hình.

| Thao tác | Kết quả quan sát được |
| --- | --- |
| Mở `/` (Dashboard) | 7 thẻ KPI, 2 biểu đồ Recharts vẽ đầy đủ, bảng 5 phiên gần đây. Banner **"Chế độ Mock / Demo Data"** hiển thị ngay đầu trang, ghi rõ "Không phải kết quả suy luận YOLO thật hay kết luận gian lận" |
| `/monitoring` | Cảnh diễn tập tổng hợp render; Bounding Box + nhãn + confidence; Pose skeleton; HUD FPS/Latency; thanh điều khiển Play/Pause/Stop; thanh trượt ngưỡng confidence; bảng lớp phủ bật/tắt |
| `/events` | Bảng 12 sự kiện, phân trang 1–6 / 12, 3 bộ lọc (loại quan sát, trạng thái xem xét, phiên). Tên loại sự kiện **trung lập**: `phone_visible`, `object_near_desk`, `head_turn_sustained`, `hand_occlusion_region`. 4 trạng thái: Chưa xem xét / Đã xem xét / Bỏ qua / Cần kiểm tra thêm |
| Mở modal "Xem xét sự kiện evt-sim-1001" | Modal hiện chi tiết, dropdown trạng thái, ô ghi chú thủ công, nút Đóng / Lưu đánh giá |
| Nhấn **Escape** | Modal đóng đúng — xác nhận yêu cầu accessibility |
| `/analytics` | Banner nêu rõ: các chỉ số Precision/Recall/F1/mAP **chỉ hiển thị khi có số liệu thực nghiệm thật từ AI Engine và Backend**. Không bịa số liệu |
| `/sessions` → "Tạo phiên thử nghiệm" | Modal có ô bắt buộc tích: *"Tôi xác nhận nguồn video là dữ liệu mô phỏng hoặc đã có sự đồng ý…"* |
| Submit form trống | Bị chặn, hiện đúng 2 lỗi: "Tên phiên phải có ít nhất 3 ký tự" và "Bắt buộc xác nhận nguồn video…" |
| `/settings` → chuyển Light Mode | Giao diện đổi sang nền sáng tức thì; toast "Đã lưu cấu hình giao diện" |
| Thu nhỏ còn **375 × 812** (mobile) | `document.scrollWidth = clientWidth = 375` → **không tràn ngang**; bố cục xếp dọc, menu thu về hamburger |
| Đọc console toàn phiên duyệt | **0 lỗi, 0 cảnh báo** ngoài log dev của Vite và React DevTools |

### 3.1 Thử kết nối Backend thật — bằng chứng cho khoảng trống tích hợp

Người kiểm tra bật Backend Phase 0 (`uvicorn backend.app.main:app --host 127.0.0.1 --port 8000`,
`curl` trả HTTP 200 đúng hợp đồng), rồi chuyển Settings sang **Live API Mode** và bấm
**"Kiểm tra kết nối (/health)"**:

```
[error] Access to fetch at 'http://localhost:8000/health' from origin 'http://localhost:5173'
        has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present
        on the requested resource.
[error] Failed to load resource: net::ERR_FAILED
```

Hai điều rút ra:

1. **Frontend xử lý lỗi đúng chuẩn**: không trắng trang, không crash. Badge chuyển đỏ
   "Mất kết nối Backend" và hiện thông báo *"Lỗi: không thể kết nối Backend API, vui lòng kiểm tra
   máy chủ cục bộ hoặc chuyển về Mock Mode."* Đây là điểm cộng cho Phase 3.
2. **Backend thiếu CORS** — lỗi thuộc Backend, không thuộc Phase 3. Ghi thành `INT-001` trong
   [[INTEGRATION_GAP_ANALYSIS]]. Antigravity đã dự báo đúng việc này tại
   [[PHASE_3_CONTRACT_PROPOSALS]] mục 3.4.

Ở Mock Mode, nút kiểm tra `/health` **không** gửi request mạng nào và trả `ok (ai-exam-guard (mock))`
— đúng thiết kế, nhãn `(mock)` minh bạch.

Quan sát phụ: ở Live Mode có **2 request `/health` giống nhau**. Nguyên nhân là `<StrictMode>` tại
`frontend/src/main.tsx:7` gọi effect hai lần trong bản dev của React; **không xảy ra ở bản build
production**. Không tính là lỗi.

---

## 4. Kết quả từng hạng mục

| # | Hạng mục | Trạng thái | Bằng chứng |
| --- | --- | --- | --- |
| 1 | Kiến trúc React | PASS | 49 tệp nguồn, 7212 dòng: tách `pages/`, `components/{ui,layout,charts,dashboard,tables,monitoring}`, `contexts/`, `hooks/`, `services/{api,mock}`, `types/`, `utils/`, `config/`. Không có logic API trong component |
| 2 | TypeScript | PASS | `tsc --noEmit` sạch; 3 tsconfig tách biệt (app/node/root); kiểu nghiệp vụ tập trung ở `src/types/domain.ts` 268 dòng |
| 3 | Tailwind CSS | PASS | `@tailwindcss/vite` v4 trong `vite.config.ts:4,7`; một tệp CSS duy nhất `src/styles/index.css`; tiện ích `cn()` gộp class |
| 4 | Routing | PASS | `src/routes/AppRoutes.tsx` + `src/config/navigation.ts`; 8 route `/`, `/monitoring`, `/sessions`, `/events`, `/analytics`, `/reports`, `/settings`, `/about` — đã mở thật từng route |
| 5 | Dashboard | PASS | 7 KPI, biểu đồ FPS/Latency, biểu đồ sự kiện, bảng phiên gần đây, nhãn Mock ở mọi thẻ số liệu |
| 6 | Monitoring | PASS | `SyntheticExamCanvas` + `VideoOverlay` tách rời; overlay dùng `ResizeObserver` nên bbox bám đúng khi đổi kích thước; HUD, ngưỡng confidence, bật/tắt lớp phủ |
| 7 | Sessions | PASS | Danh sách, tìm kiếm, lọc trạng thái, phân trang, tạo/sửa/dừng. Consent bắt buộc được kiểm cả ở form lẫn ở `MockApiService.createSession` (`mockApiService.ts:193-198` trả `VALIDATION_ERROR` HTTP 422) |
| 8 | Event History | PASS | Đã thao tác thật: lọc, phân trang, modal xem xét, ghi chú thủ công, 4 nhãn trung lập |
| 9 | Analytics | PASS | `realEvaluationResults` mặc định rỗng ở Mock Mode (`domain.ts:185-189` ghi chú rõ lý do); bố cục mẫu chỉ hiện khi người dùng **chủ động bật** |
| 10 | Reports | PASS | Có `@media print`, xuất CSV cục bộ; nút Xuất PDF bị vô hiệu kèm nhãn chờ Backend — trung thực |
| 11 | Settings | PASS | Theme, chế độ API, tham số mô hình, overlay, và **3 chính sách quyền riêng tư cố định không tắt được**: không lưu video mặc định / không gửi ra ngoài / không nhận dạng danh tính-cảm xúc-chấm điểm |
| 12 | Dark & Light Mode | PASS | Đã bật/tắt thật trên trình duyệt; lưu ở `localStorage` khoá `ai_exam_guard_theme_v1` |
| 13 | Responsive Design | PASS | Đo thật tại 375 px: không tràn ngang. Antigravity báo thêm 1920/1366/768 qua Playwright |
| 14 | Accessibility | PASS | Nút có nhãn ngữ nghĩa (ví dụ `button "Xem xét sự kiện evt-sim-1001"`, `button "Chuyển sang giao diện sáng"`); Escape đóng modal (đã thử); `prefers-reduced-motion` được khai báo |
| 15 | Mock API | PASS | `MockApiService` cài đủ 13 phương thức của `ExamGuardApiClient`, có `simulateNetwork`, lỗi mô phỏng, `AbortSignal` |
| 16 | API Service | PASS | `ExamGuardApiClient` là interface chung cho cả mock lẫn real (`types/api.ts:76-109`); `RealApiService` + `httpClient` có timeout, `AbortController`, `ApiClientError{code,status,isTimeout,isAborted}` |
| 17 | Component test | PASS | 20 test: 10 unit/mock-API, 3 component/overlay, 7 integration/navigation |
| 18 | Production build | PASS | Build thành công; xem P3R-003 về kích thước bundle |
| 19 | Bảo mật dữ liệu | PASS | Quét toàn bộ `frontend/src`: **0 kết quả** cho api_key/secret/token/password/bearer/authorization. `localStorage` chỉ có 3 khoá `ai_exam_guard_theme_v1`, `ai_exam_guard_ui_settings_v1`, `ai_exam_guard_sidebar_collapsed_v1`; `storage.ts:91` ghi qua `safePayload` nên không lưu dữ liệu tuỳ ý. Không tự bật webcam |
| 20 | Tài liệu Obsidian | PASS | 9 tài liệu riêng Phase 3 + 8 note kiến thức; `validate_vault.py` sạch |

---

## 5. Lỗi và hạn chế phát hiện được

### P3R-001 — Từ vựng mô hình và thiết bị không khớp AI Engine thật

| Mục | Nội dung |
| --- | --- |
| Mức độ | **Medium** |
| Phase | 3 → 2/4 |
| File / vị trí | `frontend/src/types/domain.ts:26-31` (`AiModelOption`, `ComputeDevice`); hiển thị ở `frontend/src/pages/Settings/SettingsPage.tsx` |
| Nguyên nhân | Phase 3 phát triển song song, chưa biết Codex sẽ chốt mô hình nào. Giao diện dùng `yolov8n-sim-demo`, `yolov8s-sim-demo`, `yolov8n-pose-sim-demo` và thiết bị `cpu | gpu` |
| Mức độ ảnh hưởng | AI Engine thật dùng `yolo26n.pt` + `pose_landmarker_lite.task`, và `EngineConfig.device` nhận `cpu` hoặc `"0"`/`"cuda:0"`. Khi nối Live Mode, giá trị người dùng chọn không ánh xạ được sang engine nếu không có adapter |
| Cách tái hiện | Mở `/settings`, đọc `value` của hai combobox; so với `ai_engine/config.py:15-17` và `ai_engine/detector.py:24-27` |
| Đề xuất sửa | Backend Phase 2 cung cấp `GET /api/v1/models` liệt kê mô hình thật kèm nhãn hiển thị, và nhận `compute_device` là `cpu|gpu` rồi tự dịch sang `cpu`/`0`. Không hard-code tên mô hình ở Frontend. Hậu tố `-sim-demo` hiện tại là cách đặt tên **trung thực**, nên giữ cho tới khi có danh sách thật |
| Agent chịu trách nhiệm | **Codex** (cung cấp endpoint) phối hợp **Antigravity** (thay nguồn danh sách) |

### P3R-002 — Chặn path traversal chỉ ở phía client

| Mục | Nội dung |
| --- | --- |
| Mức độ | **Medium** |
| Phase | 3 → 2 |
| File / vị trí | `frontend/src/pages/Sessions/SessionsPage.tsx:102` — `else if (formSource.includes('..'))` |
| Nguyên nhân | Phase 3 không có Backend để kiểm tra phía máy chủ, nên kiểm tra được đặt ở form |
| Mức độ ảnh hưởng | Kiểm tra phía client có thể bị bỏ qua hoàn toàn bằng cách gọi API trực tiếp. Nếu Phase 2 tin vào `video_source` do client gửi thì mở ra đọc tệp tuỳ ý trên máy chủ |
| Cách tái hiện | Nhập `../../etc/passwd` vào ô nguồn video → form chặn. Nhưng `MockApiService.createSession` (`mockApiService.ts:192-215`) **không** kiểm tra lại chuỗi này, chỉ kiểm tra consent |
| Đề xuất sửa | Phase 2 bắt buộc kiểm tra phía máy chủ bằng allowlist thư mục và `Path.resolve()` so với thư mục gốc được phép, đúng như [[API_CONTRACT]] dòng 37 đã yêu cầu. Giữ kiểm tra phía client làm trải nghiệm, không làm hàng rào |
| Agent chịu trách nhiệm | **Codex** (Backend Phase 2) |

### P3R-003 — Bundle JS vượt ngưỡng cảnh báo 500 kB

| Mục | Nội dung |
| --- | --- |
| Mức độ | **Low** |
| Phase | 3 |
| File / vị trí | Đầu ra `frontend/dist/assets/index-*.js` — 869.76 kB (250.65 kB gzip) |
| Nguyên nhân | Recharts được nhập tĩnh, toàn bộ route nằm trong một chunk |
| Mức độ ảnh hưởng | Thấp với ứng dụng cục bộ một máy; chỉ ảnh hưởng thời gian tải lần đầu |
| Cách tái hiện | `npm run build` → cảnh báo `Some chunks are larger than 500 kB after minification` |
| Đề xuất sửa | `React.lazy` theo route hoặc `manualChunks` tách Recharts, như chính Antigravity đã đề xuất |
| Agent chịu trách nhiệm | **Antigravity**. Đã tự ghi nhận là `P3-OPEN-001` — không phải lỗi giấu |

### Không phải lỗi — đã kiểm tra và xác nhận đúng

- Không kết nối Backend thật: **đúng phạm vi Phase 3**, Mock API đủ và có nhãn.
- 2 request `/health` trùng ở Live Mode: do `<StrictMode>` ở bản dev, không có ở production.
- Cảnh báo `width(0) and height(0)` của Recharts trong jsdom: đã được ghi nhận `P3-OPEN-002`,
  không làm fail test và không xuất hiện trên trình duyệt thật — người kiểm tra xác nhận biểu đồ
  vẽ đầy đủ trên Chromium.

---

## 6. Những gì KHÔNG được kiểm thử trong lượt nghiệm thu này

- Playwright E2E (`npm run test:e2e`) — người kiểm tra duyệt thủ công bằng trình duyệt riêng thay vì chạy lại bộ E2E của Antigravity.
- Kích thước 1920×1080, 1366×768 và 768×1024 — chỉ đo trực tiếp ở 1440×900 và 375×812.
- Trình duyệt Safari/Firefox; chỉ kiểm tra trên engine Chromium.
- Luồng WebSocket thật (`RealWebSocketClient`) — chưa có máy chủ WS để nối.
- In báo cáo ra giấy/PDF thật qua hộp thoại in của trình duyệt.

---

## 7. Liên quan

[[PHASE_1_REVIEW]], [[PARALLEL_DEVELOPMENT_REVIEW]], [[INTEGRATION_GAP_ANALYSIS]],
[[PHASE_3_RESULTS]], [[PHASE_3_TASKS]], [[PHASE_3_HANDOFF]], [[PHASE_3_BUGS]],
[[PHASE_3_DECISIONS]], [[PHASE_3_PROGRESS]], [[PHASE_3_CONTRACT_PROPOSALS]],
[[API_CONTRACT]], [[PROJECT_SCOPE]], [[PHASE_0_ACCEPTANCE_REPORT]].
