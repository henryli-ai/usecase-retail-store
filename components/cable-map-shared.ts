import type { LandingPointView } from "@/types/domain";

export type CableMapCompany = {
  companyId: string;
  companySlug: string;
  companyName: string;
  roles: string[];
  exchange: string | null;
  ticker: string | null;
};

export type CableMapCable = {
  id: string;
  slug: string;
  name: string;
  status: string;
  landingPoints: LandingPointView[];
  associatedCompanies: CableMapCompany[];
};
