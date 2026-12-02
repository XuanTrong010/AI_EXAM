"""Liệt kê moniker DirectShow trên Windows; không tạo filter hoặc bật camera."""

from dataclasses import dataclass
import hashlib
import os
from uuid import UUID


@dataclass(frozen=True)
class CameraDevice:
    index: int
    name: str
    device_token: str
    backend: str = "dshow"


@dataclass(frozen=True)
class CameraSource:
    index: int
    device_token: str

    def verify(self) -> None:
        """Kiểm lại token ngay trước mở để không âm thầm đổi thiết bị khi cắm/rút."""
        if not any(x.index == self.index and x.device_token == self.device_token for x in enumerate_cameras()):
            raise OSError("Danh sách camera đã thay đổi; cần chọn lại thiết bị.")


def enumerate_cameras() -> list[CameraDevice]:
    """Chỉ enumerate/read PropertyBag. DSHOW và MSMF có thể có thứ tự index khác nhau."""
    if os.name != "nt":
        raise NotImplementedError("Danh sách camera hiện hỗ trợ Windows DirectShow.")
    import ctypes as c
    from ctypes import wintypes as w

    class GUID(c.Structure):
        _fields_ = [("data", c.c_ubyte * 16)]

        def __init__(self, value):
            super().__init__((c.c_ubyte * 16).from_buffer_copy(UUID(value).bytes_le))

    ole = c.WinDLL("ole32")
    automation = c.WinDLL("oleaut32")
    ole.CoInitializeEx.argtypes = [c.c_void_p, w.DWORD]
    ole.CoInitializeEx.restype = c.c_long
    ole.CoCreateInstance.argtypes = [c.POINTER(GUID), c.c_void_p, w.DWORD, c.POINTER(GUID), c.POINTER(c.c_void_p)]
    ole.CoCreateInstance.restype = c.c_long
    automation.VariantClear.argtypes = [c.c_void_p]

    def method(pointer, slot, result_type, *args):
        table = c.cast(pointer, c.POINTER(c.POINTER(c.c_void_p))).contents
        return c.WINFUNCTYPE(result_type, c.c_void_p, *args)(table[slot])

    def release(pointer):
        if pointer:
            method(pointer, 2, w.ULONG)(pointer)

    def property_value(bag, name):
        # VARIANT: vt ở offset0, BSTR ở offset8, kích thước24 trên Win64 /16 trên Win32.
        value = c.create_string_buffer(24 if c.sizeof(c.c_void_p) == 8 else 16)
        try:
            hr = method(bag, 3, c.c_long, c.c_wchar_p, c.c_void_p, c.c_void_p)(bag, name, value, None)
            if hr == 0 and c.c_ushort.from_buffer(value).value == 8:
                address = c.c_void_p.from_buffer(value, 8).value
                return c.wstring_at(address) if address else ""
            return ""
        finally:
            automation.VariantClear(value)

    initialized = ole.CoInitializeEx(None, 0)
    # RPC_E_CHANGED_MODE: COM đã khởi tạo bởi host, không CoUninitialize thay host.
    if initialized < 0 and initialized != -2147417850:
        raise OSError("Không khởi tạo được camera enumerator.")
    device_enum, category = c.c_void_p(), c.c_void_p()
    try:
        hr = ole.CoCreateInstance(c.byref(GUID("62be5d10-60eb-11d0-bd3b-00a0c911ce86")), None, 1,
                                 c.byref(GUID("29840822-5b84-11d0-bd3b-00a0c911ce86")), c.byref(device_enum))
        if hr != 0:
            raise OSError("Không tạo được camera enumerator.")
        hr = method(device_enum, 3, c.c_long, c.POINTER(GUID), c.POINTER(c.c_void_p), w.DWORD)(
            device_enum, c.byref(GUID("860bb310-5d01-11d0-bd3b-00a0c911ce86")), c.byref(category), 0)
        if hr == 1:
            return []
        if hr != 0 or not category:
            raise OSError("Không liệt kê được thiết bị camera.")
        devices = []
        for index in range(256):
            moniker, bag = c.c_void_p(), c.c_void_p()
            fetched = w.ULONG()
            hr = method(category, 3, c.c_long, w.ULONG, c.POINTER(c.c_void_p), c.POINTER(w.ULONG))(
                category, 1, c.byref(moniker), c.byref(fetched))
            if hr == 1:
                break
            if hr != 0:
                raise OSError("Lỗi đọc danh sách camera.")
            try:
                hr = method(moniker, 9, c.c_long, c.c_void_p, c.c_void_p, c.POINTER(GUID), c.POINTER(c.c_void_p))(
                    moniker, None, None, c.byref(GUID("55272a00-42cb-11ce-8135-00aa004bb851")), c.byref(bag))
                if hr != 0:
                    raise OSError("Không đọc được mô tả camera.")
                name = property_value(bag, "FriendlyName") or f"Camera {index}"
                identity = property_value(bag, "DevicePath") or name
                token = hashlib.sha256(f"dshow|{index}|{identity}".encode()).hexdigest()
                devices.append(CameraDevice(index, name, token))
            finally:
                release(bag)
                release(moniker)
        return devices
    finally:
        release(category)
        release(device_enum)
        if initialized >= 0:
            ole.CoUninitialize()
