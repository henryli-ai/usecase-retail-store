import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const swc = require("next/dist/build/swc");

await swc.loadBindings(true);

process.argv = [
  process.argv[0],
  require.resolve("next/dist/bin/next"),
  "dev",
  ...process.argv.slice(2)
];

require("next/dist/bin/next");
