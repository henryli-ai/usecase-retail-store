import { format, formatDistanceToNow } from "date-fns";
import { zhTW } from "date-fns/locale";

export function LastUpdatedLabel({ timestamp }: { timestamp: string | null }) {
  if (!timestamp) {
    return <span className="text-sm text-muted-foreground">尚無更新時間</span>;
  }

  const date = new Date(timestamp);

  return (
    <span className="text-sm text-muted-foreground">
      更新於 {formatDistanceToNow(date, { addSuffix: true, locale: zhTW })}（
      {format(date, "yyyy-MM-dd HH:mm:ss")}）
    </span>
  );
}
