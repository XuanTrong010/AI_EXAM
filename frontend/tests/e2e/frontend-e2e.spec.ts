import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR || '';

async function maybeShot(page: import('@playwright/test').Page, name: string) {
  if (!SCREENSHOT_DIR) return;
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, name),
    fullPage: false,
  });
}

test.describe('AI Exam Guard Phase 3 — Kiểm thử trình duyệt thực tế (E2E)', () => {
  test('kiểm thử toàn bộ 8 trang, tương tác, modal, theme, biểu đồ và video overlay', async ({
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

    // Bật Mock Mode chủ động trong localStorage cho bộ E2E ngoại tuyến Phase 3
    await page.addInitScript(() => {
      window.localStorage.setItem(
        'ai_exam_guard_ui_settings_v2',
        JSON.stringify({ apiMode: 'mock' }),
      );
    });

    // 1. Dashboard Light Mode
    await page.goto('/');
    await expect(page.getByText('Bảng điều khiển nghiên cứu')).toBeVisible();
    await expect(page.getByText('Tổng số phiên thử nghiệm')).toBeVisible();
    await expect(page.getByText(/Chế độ Mock \/ Demo Data/i)).toBeVisible();
    await page.waitForTimeout(300);
    await maybeShot(page, '01-dashboard-light.png');

    // 2. Dark Mode & Sidebar Collapse
    await page.getByRole('button', { name: /Chuyển sang giao diện tối/i }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.getByRole('button', { name: /Thu gọn thanh bên/i }).click();
    await page.waitForTimeout(250);
    await maybeShot(page, '02-dashboard-dark.png');
    await page.getByRole('button', { name: /Mở rộng thanh bên/i }).click();

    // Quay lại Light Mode cho các ảnh tiếp theo rõ ràng
    await page.getByRole('button', { name: /Chuyển sang giao diện sáng/i }).click();
    await expect(page.locator('html')).not.toHaveClass(/dark/);

    // 3. Live Monitoring
    await page.getByRole('link', { name: 'Giám sát trực tiếp' }).click();
    await expect(page.getByText('Giám sát video nghiên cứu (Live Monitoring)')).toBeVisible();
    await expect(page.getByTestId('video-overlay')).toBeVisible();
    await expect(page.getByTestId('bounding-box-layer')).toBeVisible();
    await expect(page.getByTestId('pose-skeleton-layer')).toBeVisible();

    await page.getByRole('button', { name: /^Phát$/ }).click();
    await page.waitForTimeout(400);
    await maybeShot(page, '03-monitoring.png');

    // Bật/tắt Pose Skeleton
    const poseSwitch = page.getByRole('switch', { name: /Pose Skeleton/i });
    await poseSwitch.click();
    await expect(page.getByTestId('pose-skeleton-layer')).toHaveCount(0);
    await poseSwitch.click();
    await expect(page.getByTestId('pose-skeleton-layer')).toBeVisible();

    await page.getByRole('button', { name: /Tạm dừng/i }).click();
    await page.getByRole('button', { name: /^Dừng$/ }).click();

    // 4. Sessions: Search, Validation, Create, Detail, Stop
    await page.getByRole('link', { name: 'Phiên thử nghiệm' }).click();
    await expect(page.getByText('Quản lý phiên thử nghiệm (Sessions)')).toBeVisible();
    await page.getByRole('button', { name: /Tạo phiên thử nghiệm/i }).click();
    await page.getByRole('button', { name: /Khởi tạo phiên/i }).click();
    await expect(page.getByText(/Tên phiên phải có ít nhất 3 ký tự/i)).toBeVisible();

    await page.getByLabel(/Tên phiên thử nghiệm/i).fill('Diễn tập Playwright E2E');
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: /Khởi tạo phiên/i }).click();
    await expect(page.getByText('Diễn tập Playwright E2E')).toBeVisible();
    await maybeShot(page, '04-sessions.png');

    // Xem chi tiết phiên đầu tiên
    await page.getByRole('button', { name: /Xem chi tiết sim-sess-006/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);

    // 5. Event History: Filter & Review Modal
    await page.getByRole('link', { name: 'Lịch sử sự kiện' }).click();
    await expect(page.getByText('Lịch sử sự kiện quan sát (Event History)')).toBeVisible();
    await page.getByRole('button', { name: /Xem xét sự kiện evt-sim-1001/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByLabel(/Trạng thái xem xét của con người/i).selectOption('confirmed_observation');
    await page
      .getByLabel(/Ghi chú thủ công của người xem xét/i)
      .fill('Xác nhận qua kiểm thử Playwright.');
    await page.getByRole('button', { name: /Lưu đánh giá xem xét/i }).click();
    await expect(page.getByText('Xác nhận qua kiểm thử Playwright.')).toBeVisible();
    await maybeShot(page, '05-events.png');

    // 6. Analytics: Honest empty state & demo toggle
    await page.getByRole('link', { name: 'Phân tích mô hình' }).click();
    await expect(page.getByText('Phân tích hiệu năng mô hình (Analytics)')).toBeVisible();
    await expect(page.getByText('Chưa có dữ liệu đánh giá thực nghiệm thật')).toBeVisible();
    await page.getByRole('switch', { name: /Xem bố cục minh họa/i }).click();
    await expect(page.getByText('[Minh họa UI] Baseline CPU 640px')).toBeVisible();
    await page.waitForTimeout(300);
    await maybeShot(page, '06-analytics.png');

    // 7. Reports: Preview, CSV active, PDF disabled
    await page.getByRole('link', { name: 'Báo cáo' }).click();
    await expect(page.getByText('Báo cáo thực nghiệm (Reports)')).toBeVisible();
    await expect(page.getByRole('button', { name: /Xuất CSV/i })).toBeEnabled();
    await expect(
      page.getByRole('button', { name: /Xuất PDF \(Chờ tích hợp Backend Phase 4\)/i }),
    ).toBeDisabled();
    await maybeShot(page, '07-reports.png');

    // 8. Settings: Validation & Dark mode control
    await page.getByRole('link', { name: 'Cài đặt' }).click();
    await expect(page.getByText('Cài đặt hệ thống & Giao diện (Settings)')).toBeVisible();
    const thresholdInput = page.getByLabel(/Confidence threshold/i);
    await thresholdInput.fill('0.05');
    await page.getByRole('button', { name: /Lưu cài đặt/i }).click();
    await expect(
      page.getByText(/Confidence threshold phải nằm trong khoảng 0.10 đến 0.95/i),
    ).toBeVisible();
    await thresholdInput.fill('0.50');
    await page.getByRole('button', { name: /Lưu cài đặt/i }).click();
    await maybeShot(page, '08-settings.png');

    // 9. About: Ethics & limitations
    await page.getByRole('link', { name: 'Giới thiệu' }).click();
    await expect(
      page.getByText(/Mô hình nhận diện vật thể KHÔNG phải mô hình kết luận gian lận/i),
    ).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('kiểm tra responsive trên 1920x1080, 1366x768, Tablet và Mobile (không tràn ngang)', async ({
    page,
  }) => {
    const viewports = [
      { name: 'desktop-1920', width: 1920, height: 1080 },
      { name: 'laptop-1366', width: 1366, height: 768 },
      { name: 'tablet-768', width: 768, height: 1024 },
      { name: 'mobile-390', width: 390, height: 844 },
    ];

    await page.addInitScript(() => {
      window.localStorage.setItem(
        'ai_exam_guard_ui_settings_v2',
        JSON.stringify({ apiMode: 'mock' }),
      );
    });
    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/');
      await expect(page.getByText('Bảng điều khiển nghiên cứu')).toBeVisible();
      await page.waitForTimeout(200);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `Tràn ngang tại ${vp.name}`).toBeLessThanOrEqual(2);

      if (vp.width < 1024) {
        await page.getByRole('button', { name: /Mở menu điều hướng/i }).click();
        await expect(page.getByRole('dialog', { name: 'Menu điều hướng' })).toBeVisible();
        await maybeShot(page, `09-${vp.name}-drawer.png`);
        await page.getByRole('button', { name: /Đóng thanh điều hướng/i }).click();
        await expect(page.getByRole('dialog', { name: 'Menu điều hướng' })).toHaveCount(0);
      }
    }
  });
});
