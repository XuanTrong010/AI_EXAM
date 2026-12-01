import type { ExamGuardApiClient, RealtimeClient } from '../../types/api';
import type { ApiMode } from '../../types/domain';
import { MockApiService, MockWebSocketClient } from '../mock/mockApiService';
import { RealApiService, RealWebSocketClient } from './realApiService';

// Giữ singleton cho MockApiService để trạng thái tạo phiên / xem xét sự kiện đồng bộ giữa các trang
export const mockApiInstance = new MockApiService();
export const realApiInstance = new RealApiService();

export const mockRealtimeInstance = new MockWebSocketClient();
export const realRealtimeInstance = new RealWebSocketClient();

export function getApiClient(mode: ApiMode): ExamGuardApiClient {
  return mode === 'live' ? realApiInstance : mockApiInstance;
}

export function getRealtimeClient(mode: ApiMode): RealtimeClient {
  return mode === 'live' ? realRealtimeInstance : mockRealtimeInstance;
}
