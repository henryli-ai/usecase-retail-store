import { loadEnvFile } from "node:process";

import {
  runAllJobs,
  runCatalogJob,
  runCompanyJob,
  runIncidentJob,
  runMetricsJob,
  runScoreJob
} from "@/server/jobs";

loadEnvFile();

const job = process.argv[2];

async function main() {
  switch (job) {
    case "catalog":
      console.log(await runCatalogJob());
      break;
    case "companies":
      console.log(await runCompanyJob());
      break;
    case "incidents":
      console.log(await runIncidentJob());
      break;
    case "metrics":
      console.log(await runMetricsJob());
      break;
    case "compute-scores":
      console.log(await runScoreJob());
      break;
    case "all":
      console.log(await runAllJobs());
      break;
    default:
      throw new Error(`Unknown job: ${job}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
