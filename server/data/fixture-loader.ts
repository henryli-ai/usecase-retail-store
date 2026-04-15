import cableCatalogCore from "@/server/data/fixtures/cable-catalog-core.json";
import cableCatalogExtended from "@/server/data/fixtures/cable-catalog-extended.json";
import companyEnrichment from "@/server/data/fixtures/company-enrichment.json";
import modaIncidents from "@/server/data/fixtures/moda-incidents.json";

const fixtureManifest = {
  "cable-catalog-core.json": cableCatalogCore,
  "cable-catalog-extended.json": cableCatalogExtended,
  "company-enrichment.json": companyEnrichment,
  "moda-incidents.json": modaIncidents
} as const;

export async function loadJsonFixture<T>(
  fileName: keyof typeof fixtureManifest
): Promise<T> {
  return fixtureManifest[fileName] as T;
}
