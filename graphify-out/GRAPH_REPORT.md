# Graph Report - AI-EXAM  (2026-12-01)

## Corpus Check
- 85 files · ~19,095 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .canvas 1, .ini 1)

## Summary
- 291 nodes · 488 edges · 13 communities (10 shown, 3 thin omitted)
- Extraction: 72% EXTRACTED · 28% INFERRED · 0% AMBIGUOUS · INFERRED: 135 edges (avg confidence: 0.87)
- Token cost: 362,635 input · 0 output

## Community Hubs (Navigation)
- Quản trị dự án và phạm vi Phase 0
- Tiểu luận và kho prompt
- Metric đánh giá và quyết định
- Nhật ký lỗi và kiểm thử
- Backend FastAPI /health
- Pipeline thị giác máy tính
- Phối hợp AI và nhiệm vụ
- Script kiểm tra môi trường
- Phụ thuộc và môi trường Python
- EXP-05 CPU vs GPU comparison
- setup_graphify.sh

## God Nodes (most connected - your core abstractions)
1. `Trang chu AI Exam Guard (Vault HOME)` - 16 edges
2. `Quy tắc phối hợp các AI` - 12 edges
3. `CURRENT_TASK — nhiệm vụ hiện tại (Phase 0 done)` - 12 edges
4. `Kien truc he thong` - 12 edges
5. `BACKLOG — danh sách công việc` - 10 edges
6. `COMPLETED_TASKS — nhiệm vụ đã hoàn thành` - 10 edges
7. `TASK-006 — Backend health và kiểm thử` - 9 edges
8. `TASK-007 — Nghiệm thu và bàn giao Phase 0` - 9 edges
9. `Phát hiện vật thể` - 9 edges
10. `Quy tac chung cho AI Exam Guard` - 9 edges

## Surprising Connections (you probably didn't know these)
- `GET /health liveness endpoint` --semantically_similar_to--> `Chay Backend bang Uvicorn tren PowerShell`  [INFERRED] [semantically similar]
  docs/02_Architecture/API_CONTRACT.md → README.md
- `Cau truc thu muc workspace D:\AI-EXAM` --semantically_similar_to--> `Bao cao ban giao Phase 0`  [INFERRED] [semantically similar]
  README.md → docs/01_Project/PHASE_0_REPORT.md
- `Du lieu va ranh gioi san pham` --semantically_similar_to--> `Quy tac cot loi (du lieu mo phong, su kien la quan sat)`  [INFERRED] [semantically similar]
  AGENTS.md → docs/00_Dashboard/HOME.md
- `Du lieu va ranh gioi san pham` --semantically_similar_to--> `Rang buoc quyen rieng tu va du lieu mo phong`  [INFERRED] [semantically similar]
  AGENTS.md → docs/01_Project/PRD.md
- `Gioi han chi thuc hien Phase 0` --conceptually_related_to--> `Pham vi du an`  [INFERRED]
  AGENTS.md → docs/01_Project/PROJECT_SCOPE.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Bốn vai trò AI phối hợp qua file/Git/prompt theo COLLABORATION_RULES** — docs_04_agents_chatgpt_chatgpt, docs_04_agents_codex_codex, docs_04_agents_claude_code_claude_code, docs_04_agents_antigravity_antigravity, docs_04_agents_collaboration_rules_collaboration_rules [EXTRACTED 1.00]
- **Phase 0 verification evidence chain** — docs_07_testing_test_plan_phase0_test_scope, docs_07_testing_test_cases_tc_001, docs_07_testing_test_cases_tc_003, docs_07_testing_test_cases_tc_005, docs_07_testing_test_results_pytest_result, docs_07_testing_test_results_smoke_health_result, docs_07_testing_test_results_vault_validation_result, docs_06_logs_changelog_phase_0_acceptance [EXTRACTED 1.00]
- **Bang chung nghiem thu Phase 0** — docs_00_dashboard_progress_checklist_nghiem_thu, docs_01_project_phase_0_report_bao_cao_ban_giao_phase_0, docs_00_dashboard_kanban_bang_kanban, docs_01_project_requirements_fr_00, docs_01_project_requirements_fr_08, agents_ban_giao_bat_buoc [EXTRACTED 1.00]
- **Chuỗi 7 task Phase 0 do Codex sở hữu** — docs_05_tasks_task_001_task_001, docs_05_tasks_task_002_task_002, docs_05_tasks_task_003_task_003, docs_05_tasks_task_004_task_004, docs_05_tasks_task_005_task_005, docs_05_tasks_task_006_task_006, docs_05_tasks_task_007_task_007 [EXTRACTED 1.00]
- **Khung tiểu luận Phase 0: bảy chương chỉ có đề mục, không số liệu thực nghiệm** — docs_09_report_00_muc_luc_muc_luc_tieu_luan, docs_09_report_01_gioi_thieu_chuong_1_gioi_thieu, docs_09_report_02_co_so_ly_thuyet_chuong_2_co_so_ly_thuyet, docs_09_report_03_phan_tich_thiet_ke_chuong_3_phan_tich_va_thiet_ke, docs_09_report_04_xay_dung_he_thong_chuong_4_xay_dung_he_thong, docs_09_report_05_thuc_nghiem_danh_gia_chuong_5_thuc_nghiem_va_danh_gia, docs_09_report_06_ket_luan_chuong_6_ket_luan, docs_09_report_07_tai_lieu_tham_khao_tai_lieu_tham_khao [EXTRACTED 1.00]
- **Sandbox loopback blockage: symptom, diagnosis, decision, workaround** — docs_06_logs_bugs_env_002, docs_06_logs_daily_log_faulthandler_diagnosis, docs_06_logs_decisions_dec_009, docs_07_testing_test_plan_test_environment, docs_06_logs_handoff_reproduction_procedure [EXTRACTED 1.00]
- **Bốn kho prompt agent chia sẻ cùng ràng buộc đạo đức và quy tắc nhật ký/không tự push** — docs_10_prompts_antigravity_prompts_kho_prompt_cho_antigravity, docs_10_prompts_chatgpt_prompts_kho_prompt_cho_chatgpt, docs_10_prompts_claude_prompts_kho_prompt_cho_claude_code, docs_10_prompts_codex_prompts_kho_prompt_cho_codex, docs_10_prompts_claude_prompts_agent_ethics_guardrail, docs_10_prompts_claude_prompts_no_push_no_phase_change_rule [EXTRACTED 1.00]
- **Kỷ luật bằng chứng trước khẳng định xuyên template và chương báo cáo** — docs_11_templates_bug_template_hypothesis_vs_confirmed_cause, docs_11_templates_research_template_hypothesis_not_conclusion, docs_11_templates_handoff_template_no_unconfirmed_acceptance, docs_09_report_05_thuc_nghiem_danh_gia_health_test_not_ai_result, docs_09_report_06_ket_luan_no_feasibility_claim_before_evidence, docs_09_report_07_tai_lieu_tham_khao_citation_integrity [INFERRED 0.85]
- **Pipeline quan sát trung lập: detect → pose → gom thời gian → phát sự kiện** — docs_03_knowledge_opencv_videocapture, docs_03_knowledge_yolo_yolo, docs_03_knowledge_mediapipe_pose_landmarker, docs_03_knowledge_action_recognition_time_based_windowing, docs_03_knowledge_computer_vision_phone_visible, docs_03_knowledge_websocket_event_created [INFERRED 0.85]
- **Non-judgmental observation guardrail across decisions, evaluation and limitations** — docs_06_logs_decisions_dec_007, docs_07_testing_evaluation_observation_only_principle, docs_08_research_limitations_confidence_not_cheating_score, docs_08_research_limitations_planned_mitigations, docs_08_research_methodology_clip_manifest_and_labels [INFERRED 0.85]
- **Luong xu ly video va xem xet su kien du kien** — docs_02_architecture_data_flow_luong_video_du_kien, docs_02_architecture_data_flow_bo_gom_su_kien, docs_02_architecture_api_contract_du_thao_websocket, docs_02_architecture_api_contract_du_thao_rest_sessions_events, docs_02_architecture_database_bang_events, docs_02_architecture_database_bang_reviews, docs_02_architecture_architecture_ranh_gioi_module [INFERRED 0.85]
- **Ranh gioi quyen rieng tu va dao duc cua du an** — agents_du_lieu_va_ranh_gioi_san_pham, docs_01_project_prd_rang_buoc_quyen_rieng_tu, docs_01_project_project_scope_ngoai_muc_tieu, docs_00_dashboard_home_quy_tac_cot_loi, docs_02_architecture_data_flow_du_lieu_duoc_giu, docs_02_architecture_architecture_bind_localhost [INFERRED 0.95]

## Communities (13 total, 3 thin omitted)

### Community 0 - "Quản trị dự án và phạm vi Phase 0"
Cohesion: 0.08
Nodes (40): graphify skill trigger, Quy trinh ban giao bat buoc 8 buoc, Quy tac chung cho AI Exam Guard, AI Engine (chua trien khai), Huong dan Claude Code, Nhiem vu ra soat doc lap Phase 0, Trang chu AI Exam Guard (Vault HOME), Obsidian Vault docs lam bo nho chung (+32 more)

### Community 1 - "Tiểu luận và kho prompt"
Cohesion: 0.07
Nodes (27): Mục lục tiểu luận, Chương 1 — Giới thiệu, Chương 2 — Cơ sở lý thuyết, Chương 3 — Phân tích và thiết kế, Chương 4 — Xây dựng hệ thống, Nền tảng Phase 0 (FastAPI /health, Vault, quy trình), Chương 5 — Thực nghiệm và đánh giá, Chương 6 — Kết luận (+19 more)

### Community 2 - "Metric đánh giá và quyết định"
Cohesion: 0.07
Nodes (31): AI resolver metadata .tools/ai-resolution.json, COMPAT-001 Duplicate cv2 from opencv-python and opencv-contrib-python, Local resources excluded from Git (.tools, .venv, caches, .obsidian), Actor/session/camera-angle split to prevent data leakage, Detection metrics: IoU, confidence threshold, AP/mAP, One-to-one event matching by temporal IoU, F1 = 2PR/(P+R) with declared zero-denominator convention, Precision = TP/(TP+FP) (+23 more)

### Community 3 - "Nhật ký lỗi và kiểm thử"
Cohesion: 0.07
Nodes (31): DEP-001 Starlette 1.10.0 HTTPX TestClient deprecation warning, ENV-001 Python PATH WindowsApps alias, ENV-002 DNS and loopback socket restricted in sandbox, GPU-001 CUDA inference unverified, UI-001 UI verification blocked by minimized window, Phase 0 acceptance closure, Release 0.0.1 Phase 0 (2026-12-01), Codex Phase 0 work session (2026-11-30 to 2026-12-01) (+23 more)

### Community 4 - "Backend FastAPI /health"
Cohesion: 0.08
Nodes (10): get_health(), HealthResponse, ASGI, FastAPI, GET /health (backend.app.main:app), Pydantic schema, TestClient, Uvicorn (+2 more)

### Community 5 - "Pipeline thị giác máy tính"
Cohesion: 0.14
Nodes (17): Nhận diện hành động theo thời gian, Carreira và Zisserman — I3D/Kinetics (arXiv 1705.07750), Thị giác máy tính, Observation phone_visible, MediaPipe, MediaPipe Pose Landmarker, Bounding box, Ngưỡng confidence (+9 more)

### Community 6 - "Phối hợp AI và nhiệm vụ"
Cohesion: 0.26
Nodes (16): Google Antigravity — vai trò Frontend, ChatGPT — kiến trúc và điều phối, Claude Code — rà soát và kiểm thử, Codex — AI Engine và Backend, Quy tắc phối hợp các AI, BACKLOG — danh sách công việc, Đề xuất: review độc lập Phase 0 và cảnh báo Starlette/HTTPX, COMPLETED_TASKS — nhiệm vụ đã hoàn thành (+8 more)

### Community 8 - "Phụ thuộc và môi trường Python"
Cohesion: 0.38
Nodes (6): Backend dev dependencies (httpx, pytest), Locked Windows Python 3.11 environment (23 packages), Backend runtime dependencies (fastapi, uvicorn), Van de con ton tai sau Phase 0, Canh bao Starlette TestClient dung HTTPX deprecated, Cai lai moi truong tren may moi

### Community 11 - "EXP-05 CPU vs GPU comparison"
Cohesion: 0.67
Nodes (4): Performance metrics: FPS, p50/p95 latency, dropped frames, CPU/GPU/RAM, EXP-05 CPU vs GPU comparison, Independent and dependent variables with fixed protocol controls, RQ4 CPU vs GPU latency, FPS and resource difference

### Community 12 - "setup_graphify.sh"
Cohesion: 0.67
Nodes (3): log(), PATH, setup_graphify.sh script

## Ambiguous Edges - Review These
- `Dataview tuy chon voi bang du phong Markdown` → `NFR-05 phat trien tren CPU truoc, GPU can kiem chung`  [AMBIGUOUS]
  docs/00_Dashboard/PROGRESS.md · relation: semantically_similar_to

## Knowledge Gaps
- **18 isolated node(s):** `PATH`, `Carreira and Zisserman, Quo Vadis Action Recognition? (arXiv:1705.07750)`, `Carreira và Zisserman — I3D/Kinetics (arXiv 1705.07750)`, `Pydantic schema`, `Uvicorn` (+13 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 47 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `COMPAT-001 Duplicate cv2 from opencv-python and opencv-contrib-python` connect `Metric đánh giá và quyết định` to `Nhật ký lỗi và kiểm thử`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **What connects `PATH`, `Carreira and Zisserman, Quo Vadis Action Recognition? (arXiv:1705.07750)`, `Carreira và Zisserman — I3D/Kinetics (arXiv 1705.07750)` to the rest of the system?**
  _18 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Quản trị dự án và phạm vi Phase 0` be split into smaller, more focused modules?**
  _Cohesion score 0.08013468013468013 - nodes in this community are weakly interconnected._
- **Why does `TASK-006 — Backend health và kiểm thử` connect `Phối hợp AI và nhiệm vụ` to `Backend FastAPI /health`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `Tiểu luận và kho prompt` be split into smaller, more focused modules?**
  _Cohesion score 0.06845513413506013 - nodes in this community are weakly interconnected._
- **Why does `Release 0.0.1 Phase 0 (2026-12-01)` connect `Nhật ký lỗi và kiểm thử` to `Metric đánh giá và quyết định`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `Dataview tuy chon voi bang du phong Markdown` and `NFR-05 phat trien tren CPU truoc, GPU can kiem chung`?**
  _Edge tagged AMBIGUOUS (relation: semantically_similar_to) - confidence is low._