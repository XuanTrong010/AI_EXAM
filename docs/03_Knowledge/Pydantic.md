---
title: "Pydantic"
type: knowledge
status: reference
phase: 2
owner: Codex
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - phase-2
---

# Pydantic

## Khái niệm
Kiểm tra và serialize dữ liệu Python theo schema khai báo.

## Nguyên lý hoạt động
BaseModel/Field/Literal kiểm giới hạn, alias camelCase phục vụ Frontend; extra=forbid chặn trường lạ.

## Ví dụ minh họa
Confidence ngoài0..1 hoặc yêu cầu bật lưu video bị422.

## Code đơn giản
Đoạn rút gọn minh họa nguyên lý, không phải lệnh chạy độc lập đầy đủ.
```python
class Threshold(BaseModel):
    confidence: float = Field(ge=0, le=1)
```

## Vai trò trong dự án
schemas.py, request/response và config snapshot có kiểm tra.

## Ưu điểm và hạn chế
Schema rõ và sinh OpenAPI; vẫn cần kiểm trạng thái/GPU/đường dẫn ở Service.

## Tài liệu tham khảo
[Tài liệu gốc](https://docs.pydantic.dev/latest/concepts/models/), đối chiếu2026-12-01; hiện thực cụ thể trong backend/app/.

## Liên quan
[[API_Validation]], [[FastAPI]], [[PHASE_2_PROGRESS]].
