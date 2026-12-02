/**
 * Cấu hình môi trường đọc từ biến VITE_* (không chứa bí mật).
 */

export interface EnvConfig {
  apiBaseUrl: string;
  wsUrl: string;
  defaultUseMockApi: boolean;
  requestTimeoutMs: number;
}

function parseBoolean(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined || value === '') return fallback;
  return value.toLowerCase() === 'true';
}

export const ENV: EnvConfig = {
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000').replace(/\/+$/, ''),
  wsUrl: (import.meta.env.VITE_WS_URL ?? 'ws://127.0.0.1:8000').replace(/\/+$/, ''),
  defaultUseMockApi: parseBoolean(import.meta.env.VITE_USE_MOCK_API, false),
  requestTimeoutMs: 12000,
};
