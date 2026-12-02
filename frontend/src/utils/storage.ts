import { ENV } from '../config/env';
import type { AiModelOption, AppSettings } from '../types/domain';

/**
 * Lưu trữ cục bộ chỉ dành cho tùy chọn giao diện không nhạy cảm.
 * Tuyệt đối không lưu token bí mật, cameraToken, video hay thông tin cá nhân trong LocalStorage.
 */

export const THEME_STORAGE_KEY = 'ai_exam_guard_theme_v1';
export const SETTINGS_STORAGE_KEY = 'ai_exam_guard_ui_settings_v2';
export const SIDEBAR_STORAGE_KEY = 'ai_exam_guard_sidebar_collapsed_v1';

const VALID_MODELS: AiModelOption[] = ['yolo26n', 'pose-lite', 'combined'];

export const DEFAULT_APP_SETTINGS: AppSettings = {
  modelName: 'combined',
  computeDevice: 'cpu',
  confidenceThreshold: 0.25,
  inputImageSize: 640,
  detectionEnabled: true,
  poseEnabled: true,
  frameStep: 1,
  previewEnabled: false,
  maxGapMs: 500,
  eventMinDurationMs: 100,
  eventCooldownMs: 200,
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
    storePoseLandmarks: false,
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
      parsed.confidenceThreshold >= 0.05 &&
      parsed.confidenceThreshold <= 0.95
        ? parsed.confidenceThreshold
        : DEFAULT_APP_SETTINGS.confidenceThreshold;

    const validSizes = [320, 416, 640, 1280];
    const imageSize = validSizes.includes(Number(parsed.inputImageSize))
      ? (Number(parsed.inputImageSize) as AppSettings['inputImageSize'])
      : DEFAULT_APP_SETTINGS.inputImageSize;

    const modelName = VALID_MODELS.includes(parsed.modelName as AiModelOption)
      ? (parsed.modelName as AiModelOption)
      : DEFAULT_APP_SETTINGS.modelName;

    const frameStep =
      typeof parsed.frameStep === 'number' && parsed.frameStep >= 1 && parsed.frameStep <= 120
        ? Math.round(parsed.frameStep)
        : DEFAULT_APP_SETTINGS.frameStep;

    return {
      ...DEFAULT_APP_SETTINGS,
      modelName,
      computeDevice: parsed.computeDevice === 'gpu' ? 'gpu' : 'cpu',
      confidenceThreshold: threshold,
      inputImageSize: imageSize,
      detectionEnabled: parsed.detectionEnabled ?? DEFAULT_APP_SETTINGS.detectionEnabled,
      poseEnabled: parsed.poseEnabled ?? DEFAULT_APP_SETTINGS.poseEnabled,
      frameStep,
      previewEnabled: parsed.previewEnabled ?? DEFAULT_APP_SETTINGS.previewEnabled,
      maxGapMs:
        typeof parsed.maxGapMs === 'number' && parsed.maxGapMs >= 1 && parsed.maxGapMs <= 10000
          ? parsed.maxGapMs
          : DEFAULT_APP_SETTINGS.maxGapMs,
      eventMinDurationMs:
        typeof parsed.eventMinDurationMs === 'number' &&
        parsed.eventMinDurationMs >= 0 &&
        parsed.eventMinDurationMs <= 10000
          ? parsed.eventMinDurationMs
          : DEFAULT_APP_SETTINGS.eventMinDurationMs,
      eventCooldownMs:
        typeof parsed.eventCooldownMs === 'number' &&
        parsed.eventCooldownMs >= 0 &&
        parsed.eventCooldownMs <= 10000
          ? parsed.eventCooldownMs
          : DEFAULT_APP_SETTINGS.eventCooldownMs,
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
      privacy: {
        storeVideoByDefault: false,
        externalUploadDisabled: true,
        identityRecognitionDisabled: true,
        storePoseLandmarks: false,
      },
      apiMode:
        parsed.apiMode === 'mock' || parsed.apiMode === 'live'
          ? parsed.apiMode
          : DEFAULT_APP_SETTINGS.apiMode,
    };
  } catch {
    return DEFAULT_APP_SETTINGS;
  }
}

export function saveStoredSettings(settings: AppSettings): void {
  try {
    const safePayload: AppSettings = {
      ...settings,
      privacy: {
        storeVideoByDefault: false,
        externalUploadDisabled: true,
        identityRecognitionDisabled: true,
        storePoseLandmarks: false,
      },
    };
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(safePayload));
  } catch {
    // Bỏ qua lỗi quota / private mode
  }
}
