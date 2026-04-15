import { handleRoute } from "@/lib/api";
import { getDashboardSummary } from "@/server/services/dashboard-service";

export async function GET() {
  return handleRoute(async () => getDashboardSummary());
}
