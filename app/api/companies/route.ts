import { handleRoute, parseSearchParams } from "@/lib/api";
import { companyListQuerySchema } from "@/server/dto/query-schemas";
import { getCompanyList } from "@/server/services/company-service";

export async function GET(request: Request) {
  return handleRoute(async () => {
    const filters = parseSearchParams(request, companyListQuerySchema);
    return getCompanyList(filters);
  });
}
