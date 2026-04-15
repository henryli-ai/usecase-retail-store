import { errorResponse, ok } from "@/lib/api";
import { getCableDetail } from "@/server/services/cable-service";

export async function GET(
  _request: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const cable = await getCableDetail(params.slug);

    if (!cable) {
      return errorResponse("Cable not found", 404);
    }

    return ok(cable);
  } catch (error) {
    return errorResponse(
      error instanceof Error ? error.message : "Unexpected server error",
      500
    );
  }
}
