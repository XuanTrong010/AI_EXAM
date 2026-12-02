import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR || '';
const LIVE_BACKEND_ENABLED = process.env.E2E_LIVE_BACKEND === '1';

async function maybeShot(page: import('@playwright/test').Page, name: string) {
  if (!SCREENSHOT_DIR) return;
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, name),
    fullPage: false,
  });
}

test.describe('Phase 4 — Kiểm thử E2E thực tế Frontend ↔ Backend 0.4.0', () => {
  test.skip(!LIVE_BACKEND_ENABLED, 'Đặt E2E_LIVE_BACKEND=1 khi chạy cùng Backend 0.4.0 thật.');

  test('luồng đầy đủ Health → Camera/Sources → Preview JPEG/MJPEG → AI Session → WS → Sessions/Events/Analytics/Reports/Settings', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    // 1. Health Check & Dashboard thật (không có nhãn Mock)
    await page.goto('/');
    await expect(page.getByText('Bảng điều khiển nghiên cứu')).toBeVisible();
    await expect(page.getByText('Live Backend')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/Chế độ Mock \/ Demo Data/i)).toHaveCount(0);
    await maybeShot(page, 'p4-01-dashboard-live.png');

    // 2. Monitoring: Source Selector (File & DirectShow Camera inventory)
    await page.getByRole('link', { name: 'Giám sát trực tiếp' }).click();
    await expect(page.getByText(/Giám sát trực tiếp — Backend thật/i)).toBeVisible();
    await expect(page.getByText(/Nguồn video & Camera/i)).toBeVisible();

    // Kiểm tra tab Camera Windows DirectShow (không mở camera, có captureStatus=not_tested)
    await page.getByRole('tab', { name: /Camera Windows \/ USB \/ Điện thoại/i }).click();
    await expect(page.getByText(/captureStatus=not_tested/i)).toBeVisible();
    await maybeShot(page, 'p4-02-camera-selector.png');

    // Kiểm tra xử lý lỗi 403 khi thử check camera lúc AEG_WEBCAM_ENABLED=false (không tự chuyển Mock)
    await page.getByLabel(/Tôi xác nhận nguồn video\/camera này/i).check();
    await page.getByLabel(/Cho phép kích hoạt camera chủ động/i).check();
    await page.getByRole('button', { name: /Kiểm tra nguồn/i }).click();
    await expect(page.getByRole('alert').first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Live Backend').first()).toBeVisible();

    // 3. Chuyển về tab File video máy chủ -> Probe -> Preview không AI (JPEG & MJPEG) -> Dừng preview
    await page.getByRole('tab', { name: /File video \/ ảnh máy chủ/i }).click();
    const fileSelect = page.getByLabel(/Chọn tệp trong thư mục nguồn cho phép/i);
    await expect(fileSelect).toContainText('synthetic_person.avi');
    await fileSelect.selectOption('synthetic_person.avi');

    await page.getByRole('button', { name: /Kiểm tra nguồn/i }).click();
    await expect(page.getByText(/Nguồn sẵn sàng:/i)).toBeVisible({ timeout: 10000 });

    // Xem trước không AI
    await page.getByRole('button', { name: /Xem trước nguồn \(Không AI\)/i }).click();
    await expect(page.getByText('Xem trước nguồn thô (Không AI)')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('overlayRendered=false')).toBeVisible();

    // Chờ ảnh JPEG không AI hiển thị thật (naturalWidth > 0), chuyển thử MJPEG rồi dừng sạch
    const rawImg = page.locator('img[alt="Khung hình JPEG xem trước nguồn không AI"]');
    await expect(rawImg).toBeVisible({ timeout: 10000 });
    const rawWidth = await rawImg.evaluate((el: HTMLImageElement) => el.naturalWidth);
    expect(rawWidth).toBeGreaterThan(0);
    await maybeShot(page, 'p4-03-raw-preview.png');
    await page.getByRole('button', { name: /Dừng xem trước nguồn/i }).click();
    await expect(page.getByRole('button', { name: /Tạo & Bắt đầu phiên AI/i })).toBeEnabled({
      timeout: 10000,
    });

    // 4. Tạo & Bắt đầu phiên AI thật với YOLO26n/Combined + JPEG preview + WebSocket
    await page.getByLabel(/Tên phiên AI sẽ tạo/i).fill('Phiên E2E Backend Thật CGI');
    await page.getByRole('button', { name: /Tạo & Bắt đầu phiên AI/i }).click();

    // Chờ khung hình AI hoặc kết quả phân tích từ Backend thật
    await expect(page.getByText(/Overlay vẽ từ Backend \(Không vẽ chồng\)/i)).toBeVisible({
      timeout: 20000,
    });
    // Đảm bảo KHÔNG vẽ chồng VideoOverlay lần hai
    await expect(page.getByTestId('video-overlay')).toHaveCount(0);
    // Đảm bảo ảnh có kích thước thật > 0
    const aiImg = page.locator('img[alt^="Khung hình AI"]');
    await expect(aiImg).toBeVisible();
    const naturalWidth = await aiImg.evaluate((el: HTMLImageElement) => el.naturalWidth);
    expect(naturalWidth).toBeGreaterThan(0);

    await page.waitForTimeout(800);
    await maybeShot(page, 'p4-04-monitoring-ai-live.png');

    // Nếu phiên vẫn đang chạy thì dừng phiên
    const stopBtn = page.getByRole('button', { name: /^Dừng phiên$/ });
    if (await stopBtn.isVisible()) {
      await stopBtn.click();
      await page.waitForTimeout(1000);
    }

    // 5. Sessions page
    await page.getByRole('link', { name: 'Phiên thử nghiệm' }).click();
    await expect(page.getByText('Quản lý phiên thử nghiệm (Sessions)')).toBeVisible();
    await expect(page.getByText('Phiên E2E Backend Thật CGI').first()).toBeVisible({
      timeout: 10000,
    });
    await maybeShot(page, 'p4-05-sessions-live.png');

    // 6. Event History page
    await page.getByRole('link', { name: 'Lịch sử sự kiện' }).click();
    await expect(page.getByText('Lịch sử sự kiện quan sát (Event History)')).toBeVisible();
    await maybeShot(page, 'p4-06-events-live.png');

    // 7. Analytics page — kiểm tra có số đo thật từ phiên vừa chạy và KHÔNG tạo accuracy giả
    await page.getByRole('link', { name: 'Phân tích mô hình' }).click();
    await expect(page.getByText('Phân tích hiệu năng mô hình (Analytics)')).toBeVisible();
    await expect(page.getByText('Chưa có dữ liệu đánh giá thực nghiệm thật')).toBeVisible({
      timeout: 10000,
    });
    await expect(page.getByRole('switch', { name: /Xem bố cục minh họa/i })).toHaveCount(0);
    await page.waitForTimeout(300);
    await maybeShot(page, 'p4-07-analytics-live.png');

    // 8. Reports page — kiểm tra báo cáo thật, Chốt Snapshot, CSV/JSON bật, PDF tắt
    await page.getByRole('link', { name: 'Báo cáo' }).click();
    await expect(page.getByText('Báo cáo thực nghiệm (Reports)')).toBeVisible();
    await expect(page.getByText('Báo cáo Backend thật')).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('button', { name: /Xuất CSV/i })).toBeEnabled();
    await expect(page.getByRole('button', { name: /Xuất JSON/i })).toBeEnabled();
    await expect(
      page.getByRole('button', { name: /Xuất PDF \(Chờ tích hợp Backend Phase 4\)/i }),
    ).toBeDisabled();
    await maybeShot(page, 'p4-08-reports-live.png');

    // 9. Settings page — đồng bộ PATCH /api/v1/settings thật
    await page.getByRole('link', { name: 'Cài đặt' }).click();
    await expect(page.getByText(/Cài đặt hệ thống & Giao diện/i)).toBeVisible();
    await expect(page.getByText(/Runtime: CPU=OK/i)).toBeVisible({ timeout: 10000 });
    await page.getByLabel(/Confidence threshold/i).fill('0.30');
    await page.getByRole('button', { name: /Lưu cài đặt/i }).click();
    await expect(page.getByText(/Đã đồng bộ cài đặt lên Backend/i)).toBeVisible({ timeout: 10000 });
    await maybeShot(page, 'p4-09-settings-live.png');

    // 10. About page
    await page.getByRole('link', { name: 'Giới thiệu' }).click();
    await expect(
      page.getByText(/Mô hình nhận diện vật thể KHÔNG phải mô hình kết luận gian lận/i),
    ).toBeVisible();

    // Lọc bỏ lỗi HTTP 403 cố ý khi kiểm thử camera đang tắt
    const unexpectedConsoleErrors = consoleErrors.filter(
      (line) => !line.includes('403') && !line.includes('404'),
    );
    expect(unexpectedConsoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('kiểm tra responsive trên Live Backend ở 1920x1080, 1366x768, 768x1024 và 390x844', async ({
    page,
  }) => {
    const viewports = [
      { name: 'desktop-1920', width: 1920, height: 1080 },
      { name: 'laptop-1366', width: 1366, height: 768 },
      { name: 'tablet-768', width: 768, height: 1024 },
      { name: 'mobile-390', width: 390, height: 844 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/monitoring');
      await expect(page.getByText(/Giám sát trực tiếp — Backend thật/i)).toBeVisible();
      await page.waitForTimeout(200);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `Tràn ngang Live Monitoring tại ${vp.name}`).toBeLessThanOrEqual(2);
    }
  });
});
