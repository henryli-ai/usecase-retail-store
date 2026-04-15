import { loadJsonFixture } from "@/server/data/fixture-loader";
import type { IncidentFixture } from "@/server/ingestion/adapters/types";

export const modaAdapter = {
  async fetch() {
    return loadJsonFixture<IncidentFixture[]>("moda-incidents.json");
  },
  async normalize() {
    return this.fetch();
  }
};
