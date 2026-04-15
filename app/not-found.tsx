import Link from "next/link";
import { EmptyState } from "@/components/empty-state";

export default function NotFound() {
  return (
    <div className="space-y-6">
      <EmptyState
        title="找不到資料"
        description="目前資料集中不存在你要求的海纜或公司詳情頁。"
      />
      <Link
        href="/dashboard"
        className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
      >
        返回儀表板
      </Link>
    </div>
  );
}
