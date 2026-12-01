import { ENV } from '../config/env';
import type { AppSettings } from '../types/domain';

/**
 * Lưu trữ cục bộ chỉ dành cho tùy chọn giao diện không nhạy cảm.
 * Tuyệt đối không lưu token bí mật, video hay thông tin cá nhân trong LocalStorage.
 */

export const THEME_STORAGE_KEY = 'ai_exam_guard_theme_v1';
export const SETTINGS_STORAGE_KEY = 'ai_exam_guard_ui_settings_v1';
export const SIDEBAR_STORAGE_KEY = 'ai_exam_guard_sidebar_collapsed_v1';

export const DEFAULT_APP_SETTINGS: AppSettings = {
  modelName: 'yolov8n-sim-demo',
  computeDevice: 'cpu',
  confidenceThreshold: 0.45,
  inputImageSize: 640,
  overlays: {
    showBoundingBox: true,
    showLabelsAndConfidence: true,
    showPoseLandmark: true,
    showFps: true,
    showLatency: true,
  },
  privacy: {
    storeVideoByDefault: false,
    externalUploadDisabled: true,
    identityRecognitionDisabled: true,
  },
  apiMode: ENV.defaultUseMockApi ? 'mock' : 'live',
};

export function loadStoredSettings(): AppSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_APP_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    const threshold =
      typeof parsed.confidenceThreshold === 'number' &&
      parsed.confidenceThreshold >= 0.1 &&
      parsed.confidenceThreshold <= 0.95
        ? parsed.confidenceThreshold
        : DEFAULT_APP_SETTINGS.confidenceThreshold;

    const validSizes = [320, 416, 640, 1280];
    const imageSize = validSizes.includes(Number(parsed.inputImageSize))
      ? (Number(parsed.inputImageSize) as AppSettings['inputImageSize'])
      : DEFAULT_APP_SETTINGS.inputImageSize;

    return {
      modelName: parsed.modelName ?? DEFAULT_APP_SETTINGS.modelName,
      computeDevice: parsed.computeDevice === 'gpu' ? 'gpu' : 'cpu',
      confidenceThreshold: threshold,
      inputImageSize: imageSize,
      overlays: {
        showBoundingBox:
          parsed.overlays?.showBoundingBox ?? DEFAULT_APP_SETTINGS.overlays.showBoundingBox,
        showLabelsAndConfidence:
          parsed.overlays?.showLabelsAndConfidence ??
          DEFAULT_APP_SETTINGS.overlays.showLabelsAndConfidence,
        showPoseLandmark:
          parsed.overlays?.showPoseLandmark ?? DEFAULT_APP_SETTINGS.overlays.showPoseLandmark,
        showFps: parsed.overlays?.showFps ?? DEFAULT_APP_SETTINGS.overlays.showFps,
        showLatency: parsed.overlays?.showLatency ?? DEFAULT_APP_SETTINGS.overlays.showLatency,
      },
      // Ràng buộc quyền riêng tư luôn được giữ cố định ở Frontend
      privacy: {
        storeVideoByDefault: false,
        externalUploadDisabled: true,
        identityRecognitionDisabled: true,
      },
      // Không tự chuyển sang Live nếu không có lựa chọn rõ ràng từ người dùng
      apiMode: parsed.apiMode === 'live' ? 'live' : 'mock',
    };
  } catch {
    return DEFAULT_APP_SETTINGS;
  }
}

export function saveStoredSettings(settings: AppSettings): void {
  try {
    // Chỉ lưu các khóa giao diện không nhạy cảm
    const safePayload: AppSettings = {
      ...settings,
      privacy: {
        storeVideoByDefault: false,
        externalUploadDisabled: true,
        identityRecognitionDisabled: true,
      },
    };
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(safePayload));
  } catch {
    // Bỏ qua lỗi quota / private mode
  }
}
