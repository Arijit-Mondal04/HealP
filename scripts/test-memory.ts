import { forget, recall, remember, spaceFor } from "../lib/memory";

const TEST_PATIENT_ID = "healp_verify_test";
const EXPECTED_SPACE_ID = `patient_${TEST_PATIENT_ID}`;

async function main(): Promise<void> {
  console.log(`Starting Geniffy verification in temporary space: ${EXPECTED_SPACE_ID}`);

  const space = spaceFor(TEST_PATIENT_ID);
  if (space.boundSpace !== EXPECTED_SPACE_ID) {
    throw new Error(
      `Expected boundSpace "${EXPECTED_SPACE_ID}", got "${space.boundSpace}".`
    );
  }

  let erased = false;
  try {
    const visitNote =
      "Visit at SSKM Hospital on 2026-12-16: Confirmed severe Penicillin allergy (anaphylaxis). CBC Blood Test performed at SSKM Hospital (WBC 10,800/uL, Hb 12.1 g/dL).";

    console.log("Saving factual note via remember()...");
    const source = await remember(TEST_PATIENT_ID, visitNote);
    console.log(`Saved source id=${source.id} (initial status=${source.status}).`);

    console.log(`Waiting for Geniffy to finish learning via sources.wait("${source.id}")...`);
    const learnedSource = await space.sources.wait(source.id);
    console.log(
      `sources.wait completed: status=${learnedSource.status}, facts=${learnedSource.facts ?? "n/a"}`
    );

    if (learnedSource.status === "failed") {
      throw new Error(
        `Geniffy source learning failed: ${learnedSource.error ?? "unknown error"}`
      );
    }

    console.log('Calling briefing({ cue: "allergies and blood tests" })...');
    const briefingText = await recall(TEST_PATIENT_ID, "allergies and blood tests");
    console.log("\n--- Briefing Output ---\n" + briefingText + "\n-----------------------\n");

    if (!briefingText.toLowerCase().includes("penicillin")) {
      throw new Error('Expected "Penicillin" in briefing output, but it was not found.');
    }

    console.log('Confirmed: "Penicillin" is present in the Geniffy briefing.');
  } finally {
    console.log(`Erasing temporary space "${EXPECTED_SPACE_ID}" via forgetSpace()...`);
    await forget(TEST_PATIENT_ID);
    erased = true;
    console.log(`Erased space "${EXPECTED_SPACE_ID}".`);
  }

  if (!erased) {
    throw new Error("Test space was not erased.");
  }

  console.log("HealP Geniffy end-to-end verification PASSED.");
}

main().catch((err) => {
  console.error("HealP Geniffy verification FAILED:", err);
  process.exit(1);
});
