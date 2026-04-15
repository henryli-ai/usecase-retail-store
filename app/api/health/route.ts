import { handleRoute } from "@/lib/api";
import { getHealthStatus } from "@/server/services/health-service";

export async function GET() {
  return handleRoute(async () => getHealthStatus());
}
