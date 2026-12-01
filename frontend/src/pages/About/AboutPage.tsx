import { AlertTriangle, Cpu, Layers, Lock, ShieldCheck, Users } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';

const AI_ROLES = [
  {
    name: 'ChatGPT',
    role: 'Kiến trúc sư trưởng',
    scope: 'Định hướng kiến trúc tổng thể, phạm vi nghiên cứu và rà soát tiêu chuẩn học thuật.',
  },
  {
    name: 'Codex',
    role: 'AI Engine & Backend',
    scope: 'Xây dựng nền tảng Phase 0, AI Engine (Phase 1), Backend FastAPI, WebSocket và SQLite.',
  },
  {
    name: 'Claude Code',
    role: 'Kiểm thử & Nghiệm thu',
    scope: 'Rà soát mã nguồn độc lập, kiểm định tiêu chí chất lượng, bảo mật và nghiệm thu từng giai đoạn.',
  },
  {
    name: 'Google Antigravity',
    role: 'Frontend & UI/UX',
    scope: 'Thiết kế Design System, phát triển giao diện React/TypeScript/Tailwind và kiểm thử trải nghiệm người dùng (Phase 3).',
  },
];

const TECH_STACK = [
  'React 19',
  'TypeScript 5',
  'Vite',
  'Tailwind CSS v4',
  'React Router',
  'Lucide Icons',
  'Recharts',
  'Vitest + RTL',
  'FastAPI (Backend)',
  'WebSocket (Metadata)',
  'OpenCV / YOLO / MediaPipe (AI Engine)',
  'Obsidian Vault (Bộ nhớ chung)',
];

export function AboutPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          Giới thiệu dự án AI Exam Guard
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Tiểu luận đại học về ứng dụng Thị giác máy tính hỗ trợ con người xem xét sự kiện quan sát trong video diễn tập phòng thi.
        </p>
      </div>

      {/* Giải thích quan trọng nhất: Nhận diện vật thể != Kết luận gian lận */}
      <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-5 dark:border-amber-900/70 dark:bg-amber-950/30">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div className="space-y-1.5">
            <h3 className="text-sm font-semibold text-amber-950 dark:text-amber-200">
              Mô hình nhận diện vật thể KHÔNG phải mô hình kết luận gian lận
            </h3>
            <p className="text-xs leading-relaxed text-amber-900 dark:text-amber-300">
              Trong AI Exam Guard, các mô hình thị giác máy tính (như YOLO hoặc ước lượng tư thế) chỉ phát hiện sự hiện diện của vật thể (ví dụ: <code>phone_visible</code>) hoặc thay đổi tư thế ở một mốc thời gian nhất định kèm độ tin cậy kỹ thuật (confidence). Độ tin cậy này phản ánh mức độ chắc chắn về hình ảnh vật thể, <strong>không phải xác suất gian lận hay ý định cá nhân</strong>. Mọi đánh giá ngữ cảnh và quyết định cuối cùng hoàn toàn thuộc về con người.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              Mục tiêu nghiên cứu
            </CardTitle>
            <CardDescription>Định hướng khoa học và phạm vi thực nghiệm.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            <p>
              Nghiên cứu và xây dựng hệ thống cục bộ hỗ trợ giảng viên hoặc nhóm nghiên cứu rà soát nhanh các đoạn video diễn tập phòng thi dựa trên các quan sát trung lập có mốc thời gian (<code>offset_ms</code>).
            </p>
            <p>
              Hệ thống cung cấp giao diện quản lý phiên thử nghiệm, xem lại lịch sử sự kiện để con người xác nhận hoặc bỏ qua, đo lường hiệu năng xử lý (FPS, Latency) và xuất báo cáo thực nghiệm có thể truy ngược cấu hình mô hình.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              Kiến trúc tổng quan
            </CardTitle>
            <CardDescription>Kiến trúc module cục bộ một máy, tách biệt rõ trách nhiệm.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] dark:border-slate-800 dark:bg-slate-950/60">
              Video mô phỏng cục bộ → ai_engine/ (OpenCV + YOLO/Pose) → backend/ (FastAPI + SQLite + WebSocket) → frontend/ (React + TypeScript) → Con người xem xét
            </div>
            <p>
              Ở Phase 3, <code>frontend/</code> phát triển độc lập trên lớp <code>ExamGuardApiClient</code> với <code>MockApiService</code>, sẵn sàng chuyển đổi sang <code>RealApiService</code> khi Backend hoàn thiện ở Phase 4 mà không cần viết lại giao diện.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              Vai trò phối hợp của các AI
            </CardTitle>
            <CardDescription>Quy trình Multi-Agent sử dụng Obsidian Vault và GitHub.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {AI_ROLES.map((item) => (
              <div
                key={item.name}
                className="rounded-lg border border-slate-200 p-3 dark:border-slate-800"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {item.name}
                  </span>
                  <Badge variant="info">{item.role}</Badge>
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{item.scope}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Nguyên tắc quyền riêng tư & Giới hạn hệ thống
            </CardTitle>
            <CardDescription>Ranh giới đạo đức và kỹ thuật bắt buộc.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            <div>
              <h4 className="font-semibold text-slate-900 dark:text-slate-100">
                Nguyên tắc bảo vệ quyền riêng tư
              </h4>
              <ul className="mt-1 list-disc space-y-1 pl-4">
                <li>Chỉ sử dụng video mô phỏng hoặc dữ liệu đã có sự đồng ý rõ ràng.</li>
                <li>Xử lý cục bộ trên máy; mặc định không lưu video, không truyền dữ liệu cá nhân ra ngoài.</li>
                <li>Không nhận dạng danh tính khuôn mặt, không suy luận cảm xúc, không chấm điểm cá nhân.</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 dark:text-slate-100">
                Giới hạn kỹ thuật hiện tại
              </h4>
              <ul className="mt-1 list-disc space-y-1 pl-4">
                <li>Chịu ảnh hưởng bởi ánh sáng yếu, góc máy khuất và vật thể tương tự nhau.</li>
                <li>Mất khớp tư thế hoặc che khuất phải ghi nhận là thiếu dữ liệu (<code>unknown</code>), không suy diễn bất thường.</li>
                <li>Phase 3 hoạt động với Mock API; kết nối AI Engine và Backend thật thuộc Phase 4.</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            Công nghệ sử dụng
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {TECH_STACK.map((tech) => (
            <Badge key={tech} variant="neutral">
              {tech}
            </Badge>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
