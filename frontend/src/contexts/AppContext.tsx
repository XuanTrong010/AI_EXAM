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
import type { AppSettings, ConnectionState, HealthStatus } from '../types/domain';
import { loadStoredSettings, saveStoredSettings } from '../utils/storage';

interface AppContextValue {
  settings: AppSettings;
  updateSettings: (updater: Partial<AppSettings> | ((prev: AppSettings) => AppSettings)) => void;
  apiClient: ExamGuardApiClient;
  realtimeClient: RealtimeClient;
  connectionState: ConnectionState;
  health: HealthStatus | null;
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
  const [settings, setSettings] = useState<AppSettings>(() => loadStoredSettings());
  const [connectionState, setConnectionState] = useState<ConnectionState>(() =>
    settings.apiMode === 'mock' ? 'mock' : 'connecting',
  );
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [lastHealthError, setLastHealthError] = useState<string | null>(null);

  const apiClient = useMemo(
    () => initialClient ?? getApiClient(settings.apiMode),
    [initialClient, settings.apiMode],
  );

  const realtimeClient = useMemo(
    () => initialRealtimeClient ?? getRealtimeClient(settings.apiMode),
    [initialRealtimeClient, settings.apiMode],
  );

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

  const checkHealth = useCallback(async (): Promise<HealthStatus | null> => {
    setConnectionState(apiClient.mode === 'mock' ? 'mock' : 'connecting');
    setLastHealthError(null);
    try {
      const result = await apiClient.getHealth();
      setHealth(result);
      setConnectionState(apiClient.mode === 'mock' ? 'mock' : 'connected');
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
