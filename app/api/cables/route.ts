import { handleRoute, parseSearchParams } from "@/lib/api";
import { cableListQuerySchema } from "@/server/dto/query-schemas";
import { getCableList } from "@/server/services/cable-service";

export async function GET(request: Request) {
  return handleRoute(async () => {
    const filters = parseSearchParams(request, cableListQuerySchema);
    return getCableList(filters);
  });
}
