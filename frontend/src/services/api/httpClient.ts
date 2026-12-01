import { ENV } from '../../config/env';
import type { RequestOptions } from '../../types/api';
import { ApiClientError } from '../../types/api';

/**
 * HTTP client dùng Fetch API kèm timeout và hỗ trợ hủy yêu cầu bằng AbortController.
 */
export async function fetchJson<T>(
  baseUrl: string,
  path: string,
  init?: RequestInit,
  options?: RequestOptions,
): Promise<T> {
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

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers: {
        Accept: 'application/json',
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...(init?.headers ?? {}),
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      let detail = `Máy chủ trả mã lỗi HTTP ${response.status}.`;
      try {
        const errJson = (await response.json()) as {
          error?: { code?: string; message?: string };
          detail?: string;
        };
        detail = errJson.error?.message ?? errJson.detail ?? detail;
      } catch {
        // Giữ thông báo mặc định nếu body không phải JSON
      }
      throw new ApiClientError(detail, {
        code: `HTTP_${response.status}`,
        status: response.status,
      });
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw error;
    }
    if (error instanceof DOMException && error.name === 'AbortError') {
      if (timedOut) {
        throw new ApiClientError(
          `Quá thời gian chờ phản hồi từ Backend (${timeoutMs}ms).`,
          { code: 'TIMEOUT', isTimeout: true },
        );
      }
      throw new ApiClientError('Yêu cầu đã bị hủy.', { code: 'ABORTED', isAborted: true });
    }
    throw new ApiClientError(
      'Không thể kết nối đến Backend API. Vui lòng kiểm tra máy chủ cục bộ hoặc chuyển về Mock Mode.',
      { code: 'NETWORK_ERROR' },
    );
  } finally {
    window.clearTimeout(timer);
    options?.signal?.removeEventListener('abort', onExternalAbort);
  }
}
