import { handleRoute, parseSearchParams } from "@/lib/api";
import { incidentListQuerySchema } from "@/server/dto/query-schemas";
import { getIncidentList } from "@/server/services/incident-service";

export async function GET(request: Request) {
  return handleRoute(async () => {
    const filters = parseSearchParams(request, incidentListQuerySchema);
    return getIncidentList(filters);
  });
}
