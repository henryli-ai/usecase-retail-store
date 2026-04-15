import { loadJsonFixture } from "@/server/data/fixture-loader";
import type { CompanyEnrichmentFixture } from "@/server/ingestion/adapters/types";

export const companyEnrichmentAdapter = {
  async fetch() {
    return loadJsonFixture<CompanyEnrichmentFixture[]>("company-enrichment.json");
  },
  async normalize() {
    return this.fetch();
  }
};
