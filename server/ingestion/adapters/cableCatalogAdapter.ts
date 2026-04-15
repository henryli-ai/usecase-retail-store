import { loadJsonFixture } from "@/server/data/fixture-loader";
import type { CableCatalogFixture } from "@/server/ingestion/adapters/types";

export const cableCatalogAdapter = {
  async fetch() {
    const [core, extended] = await Promise.all([
      loadJsonFixture<CableCatalogFixture[]>("cable-catalog-core.json"),
      loadJsonFixture<CableCatalogFixture[]>("cable-catalog-extended.json")
    ]);

    return [...core, ...extended];
  },
  async normalize() {
    return this.fetch();
  }
};
