export const KOLKATA_HOSPITALS = [
  "SSKM Hospital",
  "NRS Medical College",
  "Calcutta Medical College",
  "R.G. Kar Medical College",
  "Private Clinic",
] as const;

export type KolkataHospital = (typeof KOLKATA_HOSPITALS)[number];

export interface DemoPatient {
  id: string;
  name: string;
  nameBn: string;
  ageSex: string;
  defaultReason: string;
  defaultClashCheck: string;
  sampleVisit: {
    hospitalName: KolkataHospital;
    visitDate: string;
    diagnosis: string;
    medicines: string;
    allergies: string;
    labTests: string;
  };
}

export const DEMO_PATIENTS: readonly DemoPatient[] = [
  {
    id: "ramesh_das_demo",
    name: "Ramesh Das (Demo)",
    nameBn: "রমেশ দাস (ডেমো)",
    ageSex: "58M · Demo Profile",
    defaultReason: "High fever and throat infection",
    defaultClashCheck: "Amoxicillin",
    sampleVisit: {
      hospitalName: "NRS Medical College",
      visitDate: "2026-12-10",
      diagnosis: "Type 2 Diabetes Mellitus, Hypertension, Acute Bronchitis",
      medicines: "Metformin 500mg BD, Telmisartan 40mg OD, Azithromycin 500mg OD (3 days)",
      allergies: "Penicillin (severe anaphylaxis & generalized urticaria)",
      labTests: "CBC Blood Test (WBC 11,400/uL), HbA1c (7.8%), Serum Creatinine (1.1 mg/dL)",
    },
  },
  {
    id: "ananya_sen_demo",
    name: "Ananya Sen (Demo)",
    nameBn: "অনন্যা সেন (ডেমো)",
    ageSex: "42F · Demo Profile",
    defaultReason: "Severe knee pain and persistent fatigue",
    defaultClashCheck: "CBC Blood Test",
    sampleVisit: {
      hospitalName: "Calcutta Medical College",
      visitDate: "2026-12-12",
      diagnosis: "Iron Deficiency Anemia, Early Osteoarthritis",
      medicines: "Ferrous Ascorbate 100mg OD, Calcium + Vitamin D3 OD, Paracetamol 650mg SOS",
      allergies: "NSAIDs / Ibuprofen (bronchospasm and angioedema)",
      labTests: "CBC Blood Test (Hb 9.4 g/dL), Serum Ferritin (11 ng/mL), Thyroid Profile (TSH 3.1 mIU/L)",
    },
  },
] as const;
