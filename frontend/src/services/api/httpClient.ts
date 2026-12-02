import { ENV } from '../../config/env';
import type { RequestOptions } from '../../types/api';
import { ApiClientError } from '../../types/api';
import type { PreviewFrameData } from '../../types/domain';

function createAbortContext(options?: RequestOptions) {
  const controller = new AbortController();
  const timeoutMs = options?.timeoutMs ?? ENV.requestTimeoutMs;
  let timedOut = false;

  const timer = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const onExternalAbort = () => {
    controller.abort();
  };

  if (options?.signal) {
    if (options.signal.aborted) {
      window.clearTimeout(timer);
      throw new ApiClientError('Yêu cầu đã bị hủy.', { code: 'ABORTED', isAborted: true });
    }
    options.signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  return {
    signal: controller.signal,
    timeoutMs,
    isTimedOut: () => timedOut,
    cleanup: () => {
      window.clearTimeout(timer);
      options?.signal?.removeEventListener('abort', onExternalAbort);
    },
  };
}

async function parseErrorResponse(response: Response): Promise<ApiClientError> {
  let code = `HTTP_${response.status}`;
  let detail = `Máy chủ trả mã lỗi HTTP ${response.status}.`;
  try {
    const errJson = (await response.json()) as {
      error?: { code?: string; message?: string };
      detail?: string | Array<{ msg?: string }>;
    };
    if (errJson.error) {
      code = errJson.error.code ?? code;
      detail = errJson.error.message ?? detail;
    } else if (typeof errJson.detail === 'string') {
      detail = errJson.detail;
    } else if (Array.isArray(errJson.detail) && errJson.detail.length > 0) {
      detail = errJson.detail.map((item) => item.msg ?? 'Dữ liệu không hợp lệ').join('; ');
    }
  } catch {
    // Giữ thông báo mặc định nếu body không phải JSON
  }
  return new ApiClientError(detail, { code, status: response.status });
}

function mapNetworkError(
  error: unknown,
  ctx: ReturnType<typeof createAbortContext>,
): ApiClientError {
  if (error instanceof ApiClientError) {
    return error;
  }
  if (error instanceof DOMException && error.name === 'AbortError') {
    if (ctx.isTimedOut()) {
      return new ApiClientError(
        `Quá thời gian chờ phản hồi từ Backend (${ctx.timeoutMs}ms).`,
        { code: 'TIMEOUT', isTimeout: true },
      );
    }
    return new ApiClientError('Yêu cầu đã bị hủy.', { code: 'ABORTED', isAborted: true });
  }
  return new ApiClientError(
    'Không thể kết nối đến Backend API. Vui lòng kiểm tra tiến trình Uvicorn tại địa chỉ cấu hình (hệ thống không tự chuyển sang Mock Mode).',
    { code: 'NETWORK_ERROR' },
  );
}

/**
 * HTTP client dùng Fetch API kèm timeout và hỗ trợ hủy yêu cầu bằng AbortController.
 */
export async function fetchJson<T>(
  baseUrl: string,
  path: string,
  init?: RequestInit,
  options?: RequestOptions,
): Promise<T> {
  const ctx = createAbortContext(options);
  try {
    const response = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers: {
        Accept: 'application/json',
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...(init?.headers ?? {}),
      },
      signal: ctx.signal,
    });

    if (!response.ok) {
      throw await parseErrorResponse(response);
    }

    return (await response.json()) as T;
  } catch (error) {
    throw mapNetworkError(error, ctx);
  } finally {
    ctx.cleanup();
  }
}

function parseOptionalInt(value: string | null): number | null {
  if (value === null || value === '') return null;
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? null : parsed;
}

/**
 * Đọc ảnh JPEG preview từ Backend cùng các header metadata được CORS expose:
 * X-Frame-Index, X-Offset-Ms, X-Frame-Width, X-Frame-Height, X-Overlay-Rendered.
 */
export async function fetchJpegFrame(
  baseUrl: string,
  path: string,
  options?: RequestOptions,
): Promise<PreviewFrameData> {
  const ctx = createAbortContext(options);
  try {
    const response = await fetch(`${baseUrl}${path}`, {
      method: 'GET',
      headers: {
        Accept: 'image/jpeg',
      },
      cache: 'no-store',
      signal: ctx.signal,
    });

    if (!response.ok) {
      throw await parseErrorResponse(response);
    }

    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const overlayHeader = response.headers.get('X-Overlay-Rendered');

    return {
      objectUrl,
      frameIndex: parseOptionalInt(response.headers.get('X-Frame-Index')),
      offsetMs: parseOptionalInt(response.headers.get('X-Offset-Ms')),
      width: parseOptionalInt(response.headers.get('X-Frame-Width')),
      height: parseOptionalInt(response.headers.get('X-Frame-Height')),
      overlayRendered: overlayHeader?.toLowerCase() === 'true',
    };
  } catch (error) {
    throw mapNetworkError(error, ctx);
  } finally {
    ctx.cleanup();
  }
}
