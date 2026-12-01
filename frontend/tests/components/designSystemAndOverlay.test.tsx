import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { VideoOverlay } from '../../src/components/monitoring/VideoOverlay';
import { Modal } from '../../src/components/ui/Modal';
import { ThemeProvider, useTheme } from '../../src/contexts/ThemeContext';
import { buildSyntheticFrameAnalysis } from '../../src/services/mock/mockData';
import { THEME_STORAGE_KEY } from '../../src/utils/storage';

function ThemeProbe() {
  const { theme, toggleTheme } = useTheme();
  return (
    <div>
      <span data-testid="current-theme">{theme}</span>
      <button type="button" onClick={toggleTheme}>
        Đổi theme
      </button>
    </div>
  );
}

describe('ThemeProvider', () => {
  it('chuyển đổi Light/Dark Mode và lưu vào LocalStorage', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('current-theme')).toHaveTextContent('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    await user.click(screen.getByRole('button', { name: 'Đổi theme' }));
    expect(screen.getByTestId('current-theme')).toHaveTextContent('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });
});

describe('VideoOverlay độc lập', () => {
  it('hiển thị Bounding Box, Pose Skeleton và lọc theo ngưỡng confidence', () => {
    const frame = buildSyntheticFrameAnalysis(6000); // có cả person (~0.93) và cell phone (~0.82)
    const { rerender } = render(
      <div style={{ width: 640, height: 360, position: 'relative' }}>
        <VideoOverlay
          detections={frame.detections}
          poseKeypoints={frame.poseKeypoints}
          fps={24.5}
          latencyMs={41.0}
          confidenceThreshold={0.45}
          overlays={{
            showBoundingBox: true,
            showLabelsAndConfidence: true,
            showPoseLandmark: true,
            showFps: true,
            showLatency: true,
          }}
          isMock
        />
      </div>,
    );

    expect(screen.getByTestId('bounding-box-layer')).toBeInTheDocument();
    expect(screen.getByTestId('pose-skeleton-layer')).toBeInTheDocument();
    expect(screen.getByTestId('bbox-det-phone-1')).toBeInTheDocument();
    expect(screen.getByText('24.5 FPS')).toBeInTheDocument();

    // Khi tăng ngưỡng lên 0.90, cell phone (~0.82) bị lọc bỏ và tắt Pose Skeleton
    rerender(
      <div style={{ width: 640, height: 360, position: 'relative' }}>
        <VideoOverlay
          detections={frame.detections}
          poseKeypoints={frame.poseKeypoints}
          fps={24.5}
          latencyMs={41.0}
          confidenceThreshold={0.9}
          overlays={{
            showBoundingBox: true,
            showLabelsAndConfidence: true,
            showPoseLandmark: false,
            showFps: false,
            showLatency: false,
          }}
          isMock
        />
      </div>,
    );

    expect(screen.queryByTestId('bbox-det-phone-1')).not.toBeInTheDocument();
    expect(screen.queryByTestId('pose-skeleton-layer')).not.toBeInTheDocument();
    expect(screen.queryByText('24.5 FPS')).not.toBeInTheDocument();
  });
});

describe('Modal accessibility', () => {
  it('đóng modal khi nhấn phím Escape', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(
      <Modal open onClose={onClose} title="Hộp thoại kiểm thử">
        <p>Nội dung modal</p>
      </Modal>,
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
