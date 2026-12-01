import { describe, expect, it, vi } from 'vitest';
import { RealApiService } from '../../src/services/api/realApiService';
import { MockApiService } from '../../src/services/mock/mockApiService';
import { ApiClientError } from '../../src/types/api';
import { buildReportCsv, escapeCsvCell } from '../../src/utils/csv';
import { formatConfidence, formatMetric, formatOffsetMs } from '../../src/utils/format';

describe('Tiện ích định dạng và xuất CSV', () => {
  it('định dạng offset_ms chính xác theo mm:ss.S', () => {
    expect(formatOffsetMs(0)).toBe('00:00.0');
    expect(formatOffsetMs(4200)).toBe('00:04.2');
    expect(formatOffsetMs(125800)).toBe('02:05.8');
  });

  it('định dạng confidence và metric trung thực khi thiếu dữ liệu', () => {
    expect(formatConfidence(0.864)).toBe('86.4%');
    expect(formatMetric(24.42, 'FPS')).toBe('24.4 FPS');
    expect(formatMetric(null, 'FPS')).toBe('Chưa có dữ liệu');
  });

  it('chống công thức Excel trong escapeCsvCell và gắn UTF-8 BOM khi xuất CSV', async () => {
    expect(escapeCsvCell('=CMD()')).toBe("'=CMD()");
    expect(escapeCsvCell('có, dấu phẩy')).toBe('"có, dấu phẩy"');

    const mockApi = new MockApiService({ delayMs: 0 });
    const report = await mockApi.getReport('sim-sess-001');
    const csv = buildReportCsv(report);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('MOCK_DEMO');
    expect(csv).toContain('sim-sess-001');
  });
});

describe('MockApiService', () => {
  it('tạo phiên mới, cập nhật và dừng phiên đúng luồng', async () => {
    const api = new MockApiService({ delayMs: 0 });
    const created = await api.createSession({
      name: 'Phiên kiểm thử tự động',
      videoSource: 'synthetic://unit-test.demo',
      modelName: 'yolov8n-sim-demo',
      computeDevice: 'cpu',
      notes: 'Ghi chú kiểm thử',
      consentConfirmed: true,
    });

    expect(created.status).toBe('active');
    expect(created.isMock).toBe(true);

    const updated = await api.updateSession(created.sessionId, {
      name: 'Phiên đã đổi tên',
      notes: 'Ghi chú mới',
    });
    expect(updated.name).toBe('Phiên đã đổi tên');

    const stopped = await api.stopSession(created.sessionId);
    expect(stopped.status).toBe('stopped');
    expect(stopped.endedAt).not.toBeNull();
  });

  it('từ chối tạo phiên nếu chưa xác nhận consent', async () => {
    const api = new MockApiService({ delayMs: 0 });
    await expect(
      api.createSession({
        name: 'Thiếu xác nhận',
        videoSource: 'synthetic://no-consent.demo',
        modelName: 'yolov8n-sim-demo',
        computeDevice: 'cpu',
        notes: '',
        consentConfirmed: false,
      }),
    ).rejects.toBeInstanceOf(ApiClientError);
  });

  it('lọc sự kiện và cập nhật trạng thái xem xét thủ công', async () => {
    const api = new MockApiService({ delayMs: 0 });
    const filtered = await api.listEvents({ reviewStatus: 'unreviewed', pageSize: 20 });
    expect(filtered.items.length).toBeGreaterThan(0);
    expect(filtered.items.every((e) => e.reviewStatus === 'unreviewed')).toBe(true);

    const firstId = filtered.items[0].eventId;
    const reviewed = await api.updateEventReview(firstId, {
      reviewStatus: 'confirmed_observation',
      reviewerNote: 'Đã đối chiếu thủ công.',
    });
    expect(reviewed.reviewStatus).toBe('confirmed_observation');
    expect(reviewed.reviewerNote).toBe('Đã đối chiếu thủ công.');
  });

  it('trả mảng đánh giá thực nghiệm thật rỗng trong Mock Mode (không bịa số liệu)', async () => {
    const api = new MockApiService({ delayMs: 0 });
    const analytics = await api.getAnalytics('all');
    expect(analytics.realEvaluationResults).toEqual([]);
    expect(analytics.isMock).toBe(true);
  });

  it('hỗ trợ hủy yêu cầu bằng AbortSignal', async () => {
    const api = new MockApiService({ delayMs: 50 });
    const controller = new AbortController();
    controller.abort();
    await expect(api.getHealth({ signal: controller.signal })).rejects.toMatchObject({
      isAborted: true,
    });
  });
});

describe('RealApiService', () => {
  it('đọc GET /health đúng hợp đồng Phase 0', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ status: 'ok', service: 'ai-exam-guard' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const realApi = new RealApiService('http://127.0.0.1:8000');
    const health = await realApi.getHealth();
    expect(health.status).toBe('ok');
    expect(health.service).toBe('ai-exam-guard');
    expect(health.isMock).toBe(false);
    fetchMock.mockRestore();
  });

  it('ném ApiClientError khi Backend trả HTTP 503', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ error: { code: 'UNAVAILABLE', message: 'AI chưa sẵn sàng' } }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const realApi = new RealApiService('http://127.0.0.1:8000');
    await expect(realApi.getHealth()).rejects.toMatchObject({
      status: 503,
      message: 'AI chưa sẵn sàng',
    });
    fetchMock.mockRestore();
  });
});
