import { loadEnvFile } from "node:process";

import { prisma } from "@/lib/prisma";
import { runAllJobs } from "@/server/jobs";

loadEnvFile();

async function main() {
  await prisma.sourceRecord.deleteMany();
  await prisma.healthScore.deleteMany();
  await prisma.measurement.deleteMany();
  await prisma.incident.deleteMany();
  await prisma.cableCompanyRole.deleteMany();
  await prisma.landingPoint.deleteMany();
  await prisma.cable.deleteMany();
  await prisma.company.deleteMany();
  await prisma.ingestionRun.deleteMany();

  const result = await runAllJobs();
  console.log("Seed completed", JSON.stringify(result, null, 2));
}

main()
  .catch((error) => {
    console.error("Seed failed", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
