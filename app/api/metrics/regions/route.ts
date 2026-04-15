import { handleRoute } from "@/lib/api";
import { getRegionMetricsDataset } from "@/server/services/metrics-service";

export async function GET() {
  return handleRoute(async () => getRegionMetricsDataset());
}
