import {
  Activity,
  BarChart3,
  FileSpreadsheet,
  FolderKanban,
  History,
  Info,
  LayoutDashboard,
  Settings,
} from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  shortDesc: string;
  icon: typeof LayoutDashboard;
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Tổng quan', shortDesc: 'Dashboard', icon: LayoutDashboard },
  { to: '/monitoring', label: 'Giám sát trực tiếp', shortDesc: 'Live Monitoring', icon: Activity },
  { to: '/sessions', label: 'Phiên thử nghiệm', shortDesc: 'Sessions', icon: FolderKanban },
  { to: '/events', label: 'Lịch sử sự kiện', shortDesc: 'Event History', icon: History },
  { to: '/analytics', label: 'Phân tích mô hình', shortDesc: 'Analytics', icon: BarChart3 },
  { to: '/reports', label: 'Báo cáo', shortDesc: 'Reports', icon: FileSpreadsheet },
  { to: '/settings', label: 'Cài đặt', shortDesc: 'Settings', icon: Settings },
  { to: '/about', label: 'Giới thiệu', shortDesc: 'About', icon: Info },
];
