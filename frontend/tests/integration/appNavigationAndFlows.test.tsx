import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppProvider } from '../../src/contexts/AppContext';
import { ThemeProvider } from '../../src/contexts/ThemeContext';
import { ToastProvider } from '../../src/contexts/ToastContext';
import { AppRoutes } from '../../src/routes/AppRoutes';
import { RealApiService } from '../../src/services/api/realApiService';
import { MockApiService, MockWebSocketClient } from '../../src/services/mock/mockApiService';
import type { ExamGuardApiClient } from '../../src/types/api';

function renderApp(initialEntries: string[] = ['/'], clientOverride?: ExamGuardApiClient) {
  const client = clientOverride ?? new MockApiService({ delayMs: 0 });
  const realtime = new MockWebSocketClient(60000);

  return {
    client,
    ...render(
      <ThemeProvider>
        <ToastProvider>
          <AppProvider initialClient={client} initialRealtimeClient={realtime}>
            <MemoryRouter initialEntries={initialEntries}>
              <AppRoutes />
            </MemoryRouter>
          </AppProvider>
        </ToastProvider>
      </ThemeProvider>,
    ),
  };
}

describe('Luồng tích hợp và điều hướng các trang Phase 4', () => {
  it('hiển thị Dashboard với Mock Data và xử lý Error State khi API lỗi', async () => {
    const api = new MockApiService({ delayMs: 0 });
    api.setSimulatedError('Mô phỏng lỗi kết nối mạng');
    renderApp(['/'], api);

    expect(await screen.findByText('Không thể tải dữ liệu Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Mô phỏng lỗi kết nối mạng')).toBeInTheDocument();

    api.setSimulatedError(null);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Thử tải lại/i }));

    expect(await screen.findByText('Tổng số phiên thử nghiệm')).toBeInTheDocument();
    expect(screen.getByText(/Chế độ Mock \/ Demo Data/i)).toBeInTheDocument();
  });

  it('không tự động chuyển sang Mock Mode khi Live Backend bị lỗi kết nối', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    const realApi = new RealApiService('http://127.0.0.1:8000');
    renderApp(['/'], realApi);

    expect(await screen.findByText('Không thể tải dữ liệu Dashboard')).toBeInTheDocument();
    expect(screen.getByText(/không tự chuyển sang Mock Mode/i)).toBeInTheDocument();
    expect(screen.queryByText(/Chế độ Mock \/ Demo Data/i)).not.toBeInTheDocument();
    fetchMock.mockRestore();
  });

  it('điều hướng qua các trang chính bằng Sidebar', async () => {
    const user = userEvent.setup();
    renderApp(['/']);

    expect(await screen.findByText('Bảng điều khiển nghiên cứu')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Giám sát trực tiếp' }));
    expect(await screen.findByText(/Giám sát video nghiên cứu/i)).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Giới thiệu' }));
    expect(
      await screen.findByText(/Mô hình nhận diện vật thể KHÔNG phải mô hình kết luận gian lận/i),
    ).toBeInTheDocument();
  });

  it('kiểm tra validation biểu mẫu tạo phiên thử nghiệm và tạo phiên ở trạng thái created', async () => {
    const user = userEvent.setup();
    renderApp(['/sessions']);

    expect(await screen.findByText('Quản lý phiên thử nghiệm (Sessions)')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Tạo phiên thử nghiệm/i }));

    await user.click(screen.getByRole('button', { name: /Khởi tạo phiên/i }));
    expect(await screen.findByText(/Tên phiên phải có ít nhất 3 ký tự/i)).toBeInTheDocument();
    expect(screen.getByText(/Bắt buộc xác nhận nguồn video/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Tên phiên thử nghiệm/i), 'Diễn tập kiểm thử mới');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: /Khởi tạo phiên/i }));

    expect(await screen.findByText('Diễn tập kiểm thử mới')).toBeInTheDocument();
    expect(screen.getByText('Mới tạo')).toBeInTheDocument();
  });

  it('cập nhật trạng thái xem xét sự kiện theo nhãn trung lập trên Event History', async () => {
    const user = userEvent.setup();
    renderApp(['/events']);

    expect(await screen.findByText('Lịch sử sự kiện quan sát (Event History)')).toBeInTheDocument();
    const reviewBtn = await screen.findByRole('button', { name: /Xem xét sự kiện evt-sim-1001/i });
    await user.click(reviewBtn);

    expect(await screen.findByText(/Xem xét sự kiện evt-sim-1001/i)).toBeInTheDocument();
    await user.selectOptions(
      screen.getByLabelText(/Trạng thái xem xét của con người/i),
      'confirmed_observation',
    );
    await user.type(
      screen.getByLabelText(/Ghi chú thủ công của người xem xét/i),
      'Xác nhận vật thể mẫu trong khung hình.',
    );
    await user.click(screen.getByRole('button', { name: /Lưu đánh giá xem xét/i }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(await screen.findByText('Xác nhận vật thể mẫu trong khung hình.')).toBeInTheDocument();
  });

  it('hiển thị trạng thái chưa có dữ liệu thực nghiệm thật ở Analytics và cho bật mẫu bố cục ở Mock Mode', async () => {
    const user = userEvent.setup();
    renderApp(['/analytics']);

    expect(
      await screen.findByText('Chưa có dữ liệu đánh giá thực nghiệm thật'),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('switch', { name: /Xem bố cục minh họa/i }));
    const mockMatches = await screen.findAllByText(/MOCK_TEMPLATE_ONLY/i);
    expect(mockMatches.length).toBeGreaterThanOrEqual(2);
  });

  it('kiểm tra validation ngưỡng Confidence trong Settings', async () => {
    const user = userEvent.setup();
    renderApp(['/settings']);

    const thresholdInput = await screen.findByLabelText(/Confidence threshold/i);
    await user.clear(thresholdInput);
    await user.type(thresholdInput, '0.02');
    await user.click(screen.getByRole('button', { name: /Lưu cài đặt/i }));

    expect(
      await screen.findByText(/Confidence threshold phải nằm trong khoảng 0.10 đến 0.95/i),
    ).toBeInTheDocument();
  });

  it('phân biệt rõ Xuất CSV hoạt động và Xuất PDF chưa hỗ trợ ở Reports', async () => {
    renderApp(['/reports']);

    expect(await screen.findByText('Báo cáo thực nghiệm (Reports)')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Xuất CSV/i })).toBeEnabled();
    expect(
      screen.getByRole('button', { name: /Xuất PDF \(Chờ tích hợp Backend Phase 4\)/i }),
    ).toBeDisabled();
  });
});
