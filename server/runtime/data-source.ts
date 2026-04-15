export type DataSourceMode = "database" | "mock";

function normalizeMode(value: string | undefined): DataSourceMode | "auto" {
  if (value === "database" || value === "mock" || value === "auto") {
    return value;
  }

  return "auto";
}

export function getDataSourceMode(): DataSourceMode {
  const explicitMode = normalizeMode(process.env.DATA_SOURCE_MODE);

  if (explicitMode === "database" || explicitMode === "mock") {
    return explicitMode;
  }

  const mockEnabled = process.env.MOCK_DATA_ENABLED === "true";
  const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);

  if (mockEnabled && !hasDatabaseUrl) {
    return "mock";
  }

  if (process.env.VERCEL === "1" && mockEnabled && !hasDatabaseUrl) {
    return "mock";
  }

  return "database";
}

export function isMockDataRuntime() {
  return getDataSourceMode() === "mock";
}
