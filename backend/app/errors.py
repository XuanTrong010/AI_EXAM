"""Lỗi nghiệp vụ có mã ổn định; không đưa traceback hoặc đường dẫn nội bộ ra API."""


class DomainError(Exception):
    def __init__(self, status: int, code: str, message: str):
        self.status, self.code, self.message = status, code, message
        super().__init__(message)
