"""Client CLI đọc WebSocket metadata cục bộ; không bắt đầu phiên hoặc mở camera."""

import argparse
import json
import time
import sys
from uuid import UUID

from websockets.sync.client import connect


def main():
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8", errors="replace")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("session_id", type=UUID)
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--seconds", type=float, default=15)
    args = parser.parse_args()
    if not 1 <= args.port <= 65535 or args.seconds <= 0:
        parser.error("port và seconds không hợp lệ.")
    deadline = time.monotonic() + args.seconds
    try:
        with connect(f"ws://127.0.0.1:{args.port}/ws/v1/sessions/{args.session_id}", open_timeout=5, close_timeout=3) as socket:
            while time.monotonic() < deadline:
                try:
                    message = socket.recv(timeout=min(1, max(.01, deadline - time.monotonic())))
                    print(json.dumps(json.loads(message), ensure_ascii=False))
                except TimeoutError:
                    continue
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
