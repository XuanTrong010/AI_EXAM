"""Mỗi client có queue hữu hạn; client chậm không chặn inference hoặc client khác."""

import asyncio
from dataclasses import dataclass
from datetime import datetime, timezone
import time
import anyio
from starlette.websockets import WebSocketDisconnect, WebSocketState
from .errors import DomainError


def utc_now():
    return datetime.now(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")


@dataclass(eq=False)
class Subscriber:
    session_id: str
    queue: asyncio.Queue
    dropped: int = 0
    sequence: int = 0


class ConnectionManager:
    def __init__(self, config):
        self.config = config
        self.clients: set[Subscriber] = set()
        self.closed = False

    def subscribe(self, session_id):
        if self.closed or len(self.clients) >= self.config.max_ws_clients:
            raise DomainError(429, "CONNECTION_LIMIT", "Đã đạt giới hạn kết nối metadata.")
        client = Subscriber(session_id, asyncio.Queue(maxsize=self.config.ws_queue_size))
        self.clients.add(client)
        return client

    def remove(self, client):
        self.clients.discard(client)

    def publish(self, session_id, message_type, data):
        for client in list(self.clients):
            if client.session_id != session_id:
                continue
            if client.queue.full():
                client.queue.get_nowait()
                client.dropped += 1
            client.queue.put_nowait((message_type, data, time.perf_counter()))

    async def serve(self, websocket, session_id):
        closing = asyncio.Event()
        try:
            client = self.subscribe(session_id)
        except DomainError:
            await websocket.close(code=4429, reason="Đã đạt giới hạn kết nối metadata.")
            return
        try:
            await websocket.accept()
        except BaseException:
            self.remove(client)
            raise

        async def send(kind, data, queued=None):
            client.sequence += 1
            envelope = {"schema_version": 1, "type": kind, "sequence": client.sequence, "session_id": session_id, "timestamp": utc_now(), "data": data}
            if queued is not None:
                envelope["delivery"] = {"queue_wait_ms": (time.perf_counter() - queued) * 1000, "dropped_messages": client.dropped}
            await asyncio.wait_for(websocket.send_json(envelope), self.config.send_timeout_s)

        async def sender():
            await send("connection.status", {"state": "connected", "metadata_only": True})
            while not self.closed and not closing.is_set():
                try:
                    kind, data, queued = await asyncio.wait_for(client.queue.get(), self.config.heartbeat_s)
                except asyncio.TimeoutError:
                    if closing.is_set():
                        return
                    await send("heartbeat", {"state": "alive"})
                    continue
                if closing.is_set():
                    return
                await send(kind, data, queued)
                await asyncio.sleep(self.config.ws_interval_s)

        async def receiver():
            while True:
                message = await websocket.receive()
                if message["type"] == "websocket.disconnect":
                    return
                payload = message.get("text")
                binary = message.get("bytes")
                if (payload is not None and len(payload.encode("utf-8")) > 1024) or (binary is not None and len(binary) > 1024):
                    await websocket.close(code=1009, reason="Thông điệp vượt giới hạn.")
                    return
                if message.get("text") == "ping":
                    if not client.queue.full():
                        client.queue.put_nowait(("heartbeat", {"state": "alive"}, time.perf_counter()))
                elif not client.queue.full():
                    client.queue.put_nowait(("error", {"code": "INVALID_MESSAGE", "message": "WebSocket chỉ nhận text ping; điều khiển nguồn qua REST."}, time.perf_counter()))

        tasks = [asyncio.create_task(sender()), asyncio.create_task(receiver())]
        try:
            done, pending = await asyncio.wait(tasks, return_when=asyncio.FIRST_COMPLETED)
            for task in done:
                task.result()
        except (RuntimeError, TimeoutError, ConnectionError, WebSocketDisconnect, asyncio.CancelledError):
            pass
        finally:
            # Cờ dừng cần có ngoài task.cancel(): await đã hoàn tất cùng lúc có thể
            # cho sender tiếp tục vòng lặp trước khi cancellation được quan sát.
            closing.set()
            for task in tasks:
                task.cancel()
            self.remove(client)
            # TestClient và server có thể hủy ASGI scope khi client ngắt nhanh.
            # Shield chỉ cleanup ngắn, không giữ worker hoặc kết nối vô hạn.
            with anyio.CancelScope(shield=True):
                await asyncio.gather(*tasks, return_exceptions=True)
                try:
                    if getattr(websocket, "client_state", None) != WebSocketState.DISCONNECTED:
                        await asyncio.wait_for(websocket.close(), self.config.send_timeout_s)
                except (RuntimeError, WebSocketDisconnect, TimeoutError):
                    pass
