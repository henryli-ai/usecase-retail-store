import { createHash } from "node:crypto";

export function stableHash(input: string) {
  return createHash("sha1").update(input).digest("hex");
}
