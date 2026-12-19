import { Suspense } from "react";
import { connection } from "next/server";
import { PatientPortal } from "@/components/PatientPortal";
import type { Language } from "@/lib/i18n";

interface PatientsPageProps {
  searchParams: Promise<{ lang?: string }>;
}

async function PatientsPortalLoader({ searchParams }: PatientsPageProps) {
  await connection();
  const params = await searchParams;
  const initialLanguage: Language = params.lang === "bn" ? "bn" : "en";

  return <PatientPortal initialLanguage={initialLanguage} />;
}

export default function PatientsPage({ searchParams }: PatientsPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F8FAFB] text-sm font-semibold text-[#475569]">
          Loading HealP Patient Portal...
        </div>
      }
    >
      <PatientsPortalLoader searchParams={searchParams} />
    </Suspense>
  );
}
