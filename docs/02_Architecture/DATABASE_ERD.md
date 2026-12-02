---
title: "ERD cơ sở dữ liệu Backend"
type: architecture
status: implemented
phase: 2
owner: Codex
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - phase-2
---

# ERD cơ sở dữ liệu Backend

```mermaid
erDiagram
    sessions ||--o{ observations : has
    sessions ||--o{ performance_metrics : records
    sessions ||--o{ reports : snapshots
    sessions {
        string id PK
        string name
        string source_id
        string source_type
        string status
        string created_at
        string started_at
        string ended_at
        json config
        json model_versions
        string notes
        boolean consent_confirmed
        boolean is_mock
        string stop_reason
        int total_frames
    }
    observations {
        string id PK
        string session_id FK
        string event_type
        int start_offset_ms
        int end_offset_ms
        string occurred_at
        float confidence
        json scene_statistics
        string review_status
        string reviewer_note
        string reviewed_at
        string model_version
        boolean is_mock
    }
    performance_metrics {
        string id PK
        string session_id FK
        string timestamp
        int offset_ms
        float fps
        float latency_ms
        float inference_ms
        int processed_frames
        json processing_time
        json class_counts
        json class_confidences
        json sampling
        float backend_processing_ms
        float worker_processing_ms
        float queue_wait_ms
        boolean is_mock
    }
    settings {
        int id PK
        json value
        string updated_at
    }
    reports {
        string id PK
        string session_id FK
        string generated_at
        json content
    }
    schema_version {
        int id PK
        int version
    }
```

Schema v1 có6bảng, khóa ngoại bật mỗi connection; status/confidence/offset/frame-count có check.
Index theo phiên/offset, timestamp, trạng thái/review; partial unique index chỉ cho một phiên starting/running/stopping.
UTC lưu TEXT ISO8601 chuẩn hóaZ; config và thống kê nhỏ lưu JSON. Không có bảng sinh viên, khuôn mặt,
ảnh/video hoặc landmark. Không tự xóa bản ghi/DB khi startup; chưa có API xóa.
Report snapshot là bản chụp metadata lúc phiên kết thúc, không là kết luận cá nhân.
[[DATABASE]], [[SQLAlchemy]], [[SQLite]], [[Database_Design]], [[PHASE_2_DECISIONS]].
