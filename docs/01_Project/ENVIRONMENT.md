---
title: "Kiểm tra môi trường Windows"
type: environment
status: verified
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - environment
---

# Kiểm tra môi trường Windows

## Quan sát thực tế, phiên khởi tạo 2026-11-30 đến 2026-12-01
| Thành phần | Kết quả |
| --- | --- |
| PowerShell | 7.6.9 |
| Python trên PATH | Alias WindowsApps không chạy được; `py -0p` không liệt kê interpreter |
| Python có sẵn ngoài PATH | Python 3.14.0 tại AppData/Local/Programs/Python/Python314 |
| Python dùng dự án | CPython 3.11.9 x64, gói Python NuGet, trong `.tools/python311/tools` |
| Môi trường ảo | `.venv`, pip 24.0, tách khỏi Python hệ thống |
| Git | 2.56.0.windows.4; repo mới, nhánh main, chưa commit/remote/push |
| Node.js / npm | 26.13.0 / 11.20.0; chưa khởi tạo Frontend |
| CPU | Intel Core i7-14650HX, 24 luồng logic theo Node os.cpus |
| RAM | Khoảng 15.73 GiB theo Node os.totalmem |
| GPU | NVIDIA GeForce RTX 5060 Laptop GPU, 8151 MiB VRAM |
| Driver GPU | 610.62; nvidia-smi báo CUDA UMD 13.3 |
| Obsidian | Có thư mục cài tại C:/Program Files/Obsidian; kiểm tra mở Vault ghi trong TEST_RESULTS |

`Get-CimInstance` bị từ chối trong sandbox; thông tin CPU/RAM lấy qua module `os` của Node.
`nvidia-smi` chỉ chứng minh GPU/driver nhận diện được; chưa chứng minh PyTorch CUDA hoặc MediaPipe GPU chạy.
CPU đã chạy được Python và kiểm thử Backend; chưa benchmark AI.

## Thiết lập cục bộ đã thực hiện
Tải gói CPython 3.11.9 từ
[Python NuGet](https://www.nuget.org/packages/python/3.11.9), giải nén vào `.tools`, tạo `.venv`.
SHA256 của gói tải: `9283876d58c017e0e846f95b490da3bca0fc0a6ee1134b2870677cfb7eec3c67`.
Đây là checksum ghi nhận cục bộ, không phải xác minh bằng chữ ký độc lập.
Không sửa PATH, registry, ExecutionPolicy hoặc cài driver. Không kích hoạt môi trường ảo cũng chạy được bằng đường dẫn đầy đủ.

## Lệnh kiểm tra / tái lập
```powershell
.\.venv\Scripts\python.exe --version
.\.venv\Scripts\python.exe -m pip --version
.\.venv\Scripts\python.exe -m pip check
.\.venv\Scripts\python.exe -X utf8 -m pytest -q
git --version
node --version
npm --version
nvidia-smi --query-gpu=name,memory.total,driver_version --format=csv,noheader
```

## Hướng dẫn khi thiếu công cụ
- Python 3.11: xem [Python Windows](https://docs.python.org/3.11/using/windows.html). Cài bản x64 hoặc dùng gói cục bộ được tài liệu hóa; kiểm tra đường dẫn interpreter trước khi tạo venv.
- Pip: với interpreter có ensurepip, chạy `py -3.11 -m ensurepip --upgrade`; luôn dùng `python -m pip` đúng môi trường.
- Git: [Git for Windows](https://git-scm.com/download/win), mở lại terminal sau khi tự cài.
- Node/npm: [Node.js download](https://nodejs.org/en/download); chọn bản được công cụ Frontend hỗ trợ khi bắt đầu phase đó.
- Obsidian: [Obsidian download](https://obsidian.md/download), mở `D:\AI-EXAM\docs` bằng Open folder as vault.

Không tự thay đổi cấu hình hệ điều hành để khắc phục alias. Trên máy này dùng trực tiếp `.venv/Scripts/python.exe`.
Lỗi DNS và socket do sandbox đã cần quyền chạy ngoài sandbox cho bước tải dependency/test; xem [[BUGS]].
Liên quan: [[TECH_STACK]], [[TEST_RESULTS]], [[DECISIONS]].
