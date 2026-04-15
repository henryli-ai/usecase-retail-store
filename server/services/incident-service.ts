import { listIncidents } from "@/server/repositories/incident-repository";
import { getMockIncidentList } from "@/server/runtime/mock-data";
import { isMockDataRuntime } from "@/server/runtime/data-source";
import { mapIncident } from "@/server/services/view-mappers";

type IncidentFilters = {
  status?: string;
  severity?: string;
  cable?: string;
  incidentType?: string;
};

export async function getIncidentList(filters: IncidentFilters) {
  if (isMockDataRuntime()) {
    return getMockIncidentList(filters);
  }

  const incidents = await listIncidents(filters);
  return incidents.map(mapIncident);
}
