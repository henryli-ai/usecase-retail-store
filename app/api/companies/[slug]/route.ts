import { errorResponse, ok } from "@/lib/api";
import { getCompanyDetail } from "@/server/services/company-service";

export async function GET(
  _request: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const company = await getCompanyDetail(params.slug);

    if (!company) {
      return errorResponse("Company not found", 404);
    }

    return ok(company);
  } catch (error) {
    return errorResponse(
      error instanceof Error ? error.message : "Unexpected server error",
      500
    );
  }
}
