import { Menu, Moon, RefreshCw, Sun, Wifi, WifiOff } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useAppContext } from '../../contexts/AppContext';
import { useTheme } from '../../contexts/ThemeContext';
import { Badge } from '../ui/Badge';
import { NAV_ITEMS } from '../../config/navigation';

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

export function Header({ onOpenMobileMenu }: HeaderProps) {
  const { pathname } = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { settings, connectionState, checkHealth } = useAppContext();

  const currentNav = NAV_ITEMS.find((item) =>
    item.to === '/' ? pathname === '/' : pathname.startsWith(item.to),
  );

  const connectionBadge = () => {
    if (settings.apiMode === 'mock') {
      return (
        <Badge variant="mock">
          <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
          Mock API
        </Badge>
      );
    }
    if (connectionState === 'connected') {
      return (
        <Badge variant="success">
          <Wifi className="h-3 w-3" />
          Live Backend
        </Badge>
      );
    }
    if (connectionState === 'connecting') {
      return (
        <Badge variant="info">
          <RefreshCw className="h-3 w-3 animate-spin" />
          Đang kết nối
        </Badge>
      );
    }
    return (
      <Badge variant="danger">
        <WifiOff className="h-3 w-3" />
        Mất kết nối Backend
      </Badge>
    );
  };

  return (
    <header className="no-print sticky top-0 z-30 flex h-15 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur-sm lg:px-6 dark:border-slate-800 dark:bg-slate-900/90">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Mở menu điều hướng"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold text-slate-900 dark:text-slate-100">
            {currentNav?.label ?? 'AI Exam Guard'}
          </h1>
          {currentNav && (
            <p className="hidden text-[11px] text-slate-500 sm:block dark:text-slate-400">
              {currentNav.shortDesc} • Công cụ hỗ trợ con người xem xét quan sát
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => void checkHealth()}
          title="Kiểm tra trạng thái dịch vụ"
          className="rounded-full transition-opacity hover:opacity-85"
          aria-label="Kiểm tra lại kết nối dịch vụ"
        >
          {connectionBadge()}
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
          title={theme === 'dark' ? 'Chế độ sáng (Light Mode)' : 'Chế độ tối (Dark Mode)'}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>
    </header>
  );
}
