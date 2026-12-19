import { Suspense } from "react";
import { connection } from "next/server";
import { DoctorPortal } from "@/components/DoctorPortal";
import type { Language } from "@/lib/i18n";

interface DoctorPageProps {
  searchParams: Promise<{ lang?: string; patientId?: string }>;
}

async function DoctorPortalLoader({ searchParams }: DoctorPageProps) {
  await connection();
  const params = await searchParams;
  const initialLanguage: Language = params.lang === "bn" ? "bn" : "en";
  const initialPatientId = params.patientId?.trim() ?? "";

  return (
    <DoctorPortal
      initialLanguage={initialLanguage}
      initialPatientId={initialPatientId}
    />
  );
}

export default function DoctorPage({ searchParams }: DoctorPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F8FAFB] text-sm font-semibold text-[#475569]">
          Loading HealP Doctor Portal...
        </div>
      }
    >
      <DoctorPortalLoader searchParams={searchParams} />
    </Suspense>
  );
}
