import { Suspense } from "react";
import { connection } from "next/server";
import { HealPDashboard } from "@/components/HealPDashboard";
import type { Language } from "@/lib/i18n";

interface PatientDashboardPageProps {
  params: Promise<{ patientId: string }>;
  searchParams: Promise<{
    lang?: string;
    consent?: string;
    role?: string;
    emergency?: string;
  }>;
}

async function PatientDashboardLoader({
  params,
  searchParams,
}: PatientDashboardPageProps) {
  await connection();
  const [{ patientId }, query] = await Promise.all([params, searchParams]);
  const decodedPatientId = decodeURIComponent(patientId).trim();
  const initialLanguage: Language = query.lang === "bn" ? "bn" : "en";
  const initialConsent = query.consent === "1";
  const initialRole = query.role === "doctor" ? "doctor" : "patient";
  const initialEmergency = initialRole === "doctor" && query.emergency === "1";
  const hasGeniffyKey = Boolean(process.env.GENIFFY_API_KEY?.trim());
  const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY?.trim());

  return (
    <HealPDashboard
      patientId={decodedPatientId}
      hasGeniffyKey={hasGeniffyKey}
      hasGeminiKey={hasGeminiKey}
      initialLanguage={initialLanguage}
      initialConsent={initialConsent}
      initialRole={initialRole}
      initialEmergency={initialEmergency}
    />
  );
}

export default function PatientDashboardPage({
  params,
  searchParams,
}: PatientDashboardPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-100 text-sm font-semibold text-slate-700">
          Loading HealP Patient Dashboard...
        </div>
      }
    >
      <PatientDashboardLoader params={params} searchParams={searchParams} />
    </Suspense>
  );
}
