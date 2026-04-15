import { handleRoute, parseSearchParams } from "@/lib/api";
import { sourceListQuerySchema } from "@/server/dto/query-schemas";
import { getSourceList } from "@/server/services/source-service";

export async function GET(request: Request) {
  return handleRoute(async () => {
    const filters = parseSearchParams(request, sourceListQuerySchema);
    return getSourceList(filters);
  });
}
