import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { getApiClient, getRealtimeClient } from '../services/api';
import type { ExamGuardApiClient, RealtimeClient } from '../types/api';
import type {
  AppSettings,
  ConnectionState,
  HealthStatus,
  ModelsCatalog,
} from '../types/domain';
import { loadStoredSettings, saveStoredSettings } from '../utils/storage';

interface AppContextValue {
  settings: AppSettings;
  updateSettings: (updater: Partial<AppSettings> | ((prev: AppSettings) => AppSettings)) => void;
  apiClient: ExamGuardApiClient;
  realtimeClient: RealtimeClient;
  connectionState: ConnectionState;
  health: HealthStatus | null;
  modelsCatalog: ModelsCatalog | null;
  lastHealthError: string | null;
  checkHealth: () => Promise<HealthStatus | null>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({
  children,
  initialClient,
  initialRealtimeClient,
}: {
  children: ReactNode;
  initialClient?: ExamGuardApiClient;
  initialRealtimeClient?: RealtimeClient;
}) {
  const [settings, setSettings] = useState<AppSettings>(() => {
    const stored = loadStoredSettings();
    if (initialClient) {
      return { ...stored, apiMode: initialClient.mode };
    }
    return stored;
  });

  const apiClient = useMemo(
    () => initialClient ?? getApiClient(settings.apiMode),
    [initialClient, settings.apiMode],
  );

  const realtimeClient = useMemo(
    () => initialRealtimeClient ?? getRealtimeClient(settings.apiMode),
    [initialRealtimeClient, settings.apiMode],
  );

  const [connectionState, setConnectionState] = useState<ConnectionState>(() =>
    apiClient.mode === 'mock' ? 'mock' : 'connecting',
  );
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [modelsCatalog, setModelsCatalog] = useState<ModelsCatalog | null>(null);
  const [lastHealthError, setLastHealthError] = useState<string | null>(null);

  const updateSettings = useCallback(
    (updater: Partial<AppSettings> | ((prev: AppSettings) => AppSettings)) => {
      setSettings((prev) => {
        const next =
          typeof updater === 'function'
            ? updater(prev)
            : {
                ...prev,
                ...updater,
                overlays: updater.overlays
                  ? { ...prev.overlays, ...updater.overlays }
                  : prev.overlays,
              };
        saveStoredSettings(next);
        return next;
      });
    },
    [],
  );

  /**
   * Kiểm tra sức khỏe Backend và đồng bộ cấu hình mặc định (chỉ khi người dùng đang ở Live Mode).
   * Tuyệt đối KHÔNG tự động chuyển sang Mock Mode khi Backend gặp lỗi.
   */
  const checkHealth = useCallback(async (): Promise<HealthStatus | null> => {
    setConnectionState(apiClient.mode === 'mock' ? 'mock' : 'connecting');
    setLastHealthError(null);
    try {
      const result = await apiClient.getHealth();
      setHealth(result);
      setConnectionState(apiClient.mode === 'mock' ? 'mock' : 'connected');

      // Tải danh mục mô hình và đồng bộ settings từ Backend nếu thành công
      try {
        const [catalog, backendSettings] = await Promise.all([
          apiClient.getModels(),
          apiClient.mode === 'live' ? apiClient.getSettings() : Promise.resolve(null),
        ]);
        setModelsCatalog(catalog);
        if (backendSettings) {
          setSettings((prev) => {
            const merged: AppSettings = {
              ...prev,
              ...backendSettings,
              overlays: { ...prev.overlays, ...backendSettings.overlays },
              privacy: { ...prev.privacy, ...backendSettings.privacy },
              apiMode: prev.apiMode,
            };
            saveStoredSettings(merged);
            return merged;
          });
        }
      } catch {
        // Không làm hỏng health check nếu endpoint phụ chưa sẵn sàng
      }
      return result;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Không thể kiểm tra kết nối dịch vụ.';
      setHealth(null);
      setLastHealthError(message);
      setConnectionState('error');
      return null;
    }
  }, [apiClient]);

  useEffect(() => {
    void checkHealth();
  }, [checkHealth]);

  const value = useMemo<AppContextValue>(
    () => ({
      settings,
      updateSettings,
      apiClient,
      realtimeClient,
      connectionState,
      health,
      modelsCatalog,
      lastHealthError,
      checkHealth,
    }),
    [
      settings,
      updateSettings,
      apiClient,
      realtimeClient,
      connectionState,
      health,
      modelsCatalog,
      lastHealthError,
      checkHealth,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext phải được gọi bên trong AppProvider');
  }
  return ctx;
}
