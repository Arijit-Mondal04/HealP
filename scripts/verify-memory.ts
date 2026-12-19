import dotenv from "dotenv";
import * as memory from "../lib/memory";

dotenv.config({ path: ".env.local" });

const expectedExports = [
  "spaceFor",
  "recall",
  "remember",
  "getAllMemories",
  "correctMemory",
  "forget",
] as const;

for (const name of expectedExports) {
  if (typeof memory[name] !== "function") {
    throw new Error(`Expected lib/memory.ts to export function "${name}".`);
  }
}

console.log("Verified lib/memory.ts exports:", expectedExports.join(", "));

// Verify X-Request-ID error logging path when GENIFFY_API_KEY is absent or invalid
if (!process.env.GENIFFY_API_KEY?.trim()) {
  try {
    memory.spaceFor("verify-patient");
    throw new Error("Expected spaceFor() to throw when GENIFFY_API_KEY is missing.");
  } catch (err) {
    if (memory.isGeniffyError(err)) {
      console.log(
        "Verified GeniffyError handling when GENIFFY_API_KEY is unset (no live network call made)."
      );
    } else {
      throw err;
    }
  }
} else {
  console.log("GENIFFY_API_KEY is present in .env.local.");
}
