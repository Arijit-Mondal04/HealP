export type Language = "en" | "bn";

export interface TranslationBundle {
  homeLink: string;
  switchPatientLink: string;
  brandTitle: string;
  brandSubtitle: string;
  demoOnlyBadge: string;
  patientLabel: string;
  consentLabel: string;
  consentRequiredWarning: string;
  languageLabel: string;
  geniffyConfigured: string;
  geniffyMissing: string;
  geminiConfigured: string;
  geminiMissing: string;
  tabs: {
    record: string;
    briefing: string;
    memory: string;
  };
  tab1: {
    title: string;
    subtitle: string;
    uploadTitle: string;
    uploadButton: string;
    uploading: string;
    uploadHint: string;
    aiDraftNotice: string;
    loadSampleButton: string;
    quickFillDemoButton: string;
    hospitalName: string;
    visitDate: string;
    diagnosis: string;
    medicines: string;
    allergies: string;
    labTests: string;
    saveVisit: string;
    saving: string;
    factualOnlyNote: string;
    savedSuccess: string;
  };
  tab2: {
    title: string;
    subtitle: string;
    currentHospital: string;
    reasonForVisit: string;
    reasonPlaceholder: string;
    generateButton: string;
    generating: string;
    cardTitle: string;
    criticalAllergies: string;
    activeMedicines: string;
    recentLabTests: string;
    keyPastVisits: string;
    rawRecallHeading: string;
    clashTitle: string;
    clashSubtitle: string;
    clashPlaceholder: string;
    checkClashButton: string;
    checkingClash: string;
    redAllergyAlert: string;
    amberDuplicateAlert: string;
    clearAlert: string;
  };
  tab3: {
    title: string;
    subtitle: string;
    refreshButton: string;
    loading: string;
    contextHeading: string;
    recordsHeading: string;
    updateTitle: string;
    updateSubtitle: string;
    memoryIdLabel: string;
    memoryIdPlaceholder: string;
    updatedTextLabel: string;
    updatedTextPlaceholder: string;
    applyCorrectionButton: string;
    applyingCorrection: string;
    selectToEdit: string;
    dangerTitle: string;
    dangerSubtitle: string;
    forgetButton: string;
    modalTitle: string;
    modalBody: string;
    modalConfirm: string;
    modalCancel: string;
    forgetting: string;
  };
  common: {
    dismiss: string;
    errorPrefix: string;
    noneRecorded: string;
  };
  patientControls: {
    newPatientButton: string;
    copyIdButton: string;
    copiedFeedback: string;
    healPIdLabel: string;
    enterIdPlaceholder: string;
    loadIdButton: string;
    loadedExternalBanner: string;
    createdPatientBanner: string;
    modalTitle: string;
    modalSubtitle: string;
    patientNameLabel: string;
    patientNamePlaceholder: string;
    ageGenderLabel: string;
    ageGenderPlaceholder: string;
    modalConsentLabel: string;
    modalNameRequired: string;
    modalConsentRequired: string;
    modalSubmit: string;
    modalCancel: string;
    invalidHealPIdError: string;
  };
  portal: {
    pageTitle: string;
    pageSubtitle: string;
    registerTitle: string;
    registerSubtitle: string;
    registerSubmit: string;
    returningTitle: string;
    returningSubtitle: string;
    returningButton: string;
    demoAndRecentTitle: string;
    demoAndRecentSubtitle: string;
    demoBadge: string;
    customBadge: string;
    openCardCta: string;
    deleteButton: string;
    deleteConfirmTitle: string;
    deleteConfirmBody: string;
    deleteConfirmButton: string;
    deleteCancelButton: string;
    deletingLabel: string;
    deletedSuccess: string;
  };
  landing: {
    nav: {
      brandTagline: string;
      howItWorks: string;
      security: string;
      faq: string;
      openPortal: string;
    };
    heroHeadline: string;
    heroSubheadline: string;
    heroCta: string;
    phone: {
      headerTitle: string;
      patientName: string;
      patientId: string;
      allergyBannerTitle: string;
      allergyBannerDetail: string;
      medsLabel: string;
      medsValue: string;
      labsLabel: string;
      labsValue: string;
      chipSynced: string;
      chipAllergy: string;
    };
    problems: Array<{ title: string; description: string }>;
    howItWorksHeading: string;
    howItWorksSubheading: string;
    threeSteps: Array<{
      step: string;
      title: string;
      description: string;
      visualLabel: string;
    }>;
    interactiveDemo: {
      heading: string;
      subheading: string;
      visit1Tab: string;
      visit2Tab: string;
      rxTitle: string;
      rxHospital: string;
      rxDate: string;
      rxLines: string[];
      rxScanning: string;
      visit1Badge: string;
      visit1Allergy: string;
      visit1Lab: string;
      visit1Med: string;
      visit2Badge: string;
      visit2BriefingTitle: string;
      visit2ClashAlert: string;
      visit2DuplicateNote: string;
      visit2MedsNote: string;
    };
    hospitalFlow: {
      heading: string;
      subheading: string;
      fromHospital: string;
      centerHub: string;
      toHospital: string;
      chip1: string;
      chip2: string;
    };
    tagsBoardLabel: string;
    whoItsFor: {
      heading: string;
      tabs: Array<{ id: "patients" | "doctors" | "hospitals"; label: string; headline: string; benefit: string }>;
    };
    security: {
      heading: string;
      subheading: string;
      items: Array<{ title: string; description: string }>;
    };
    faq: {
      heading: string;
      items: Array<{ question: string; answer: string }>;
    };
    finalCta: {
      headline: string;
      button: string;
      reassurance: string;
    };
    footer: {
      productTitle: string;
      productLinks: string[];
      companyTitle: string;
      companyLinks: string[];
      legalTitle: string;
      legalLinks: string[];
      supportEmail: string;
      privacyNote: string;
      copyright: string;
    };
  };
}

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  en: {
    homeLink: "← Home",
    switchPatientLink: "← Switch Patient",
    brandTitle: "HealP",
    brandSubtitle: "Health Pillar · Continuity of Care Across Kolkata Hospitals",
    demoOnlyBadge: "Test / Demo Data Only",
    patientLabel: "Active Patient",
    consentLabel:
      "Patient consent confirmed to store and retrieve continuity-of-care records.",
    consentRequiredWarning:
      "Please check the Patient Consent box in the top bar before saving or updating records.",
    languageLabel: "Language",
    geniffyConfigured: "Geniffy Memory Ready",
    geniffyMissing: "GENIFFY_API_KEY Missing",
    geminiConfigured: "Gemini AI Ready",
    geminiMissing: "GEMINI_API_KEY Missing",
    tabs: {
      record: "1. Record Hospital Visit",
      briefing: "2. 30-Second Doctor Briefing & Clash Check",
      memory: "3. What Do You Remember?",
    },
    tab1: {
      title: "Record Hospital Visit",
      subtitle:
        "Save factual clinical intake to Geniffy patient memory. AI drafts are never saved automatically.",
      uploadTitle: "Prescription / Lab Report Auto-Fill (Gemini Vision)",
      uploadButton: "Upload Prescription / Lab Report Photo",
      uploading: "Reading photo with Gemini Vision...",
      uploadHint:
        "Uploads image to Gemini Vision (gemini-3.5-flash-lite) to pre-fill fields below for your verification.",
      aiDraftNotice:
        "Form pre-filled from uploaded photo. Please verify every field carefully before saving.",
      loadSampleButton: "Fill Demo Visit",
      quickFillDemoButton: "Quick-Fill Demo Data",
      hospitalName: "Hospital Name",
      visitDate: "Visit Date",
      diagnosis: "Diagnosis",
      medicines: "Medicines & Doses",
      allergies: "Allergies",
      labTests: "Lab Tests Done",
      saveVisit: "Save Visit",
      saving: "Saving Visit to Geniffy...",
      factualOnlyNote:
        "Saves ONLY verified factual visit fields via Geniffy remember().",
      savedSuccess: "Factual visit record saved to patient memory.",
    },
    tab2: {
      title: "30-Second Doctor Briefing & Clash Checker",
      subtitle:
        "Retrieve longitudinal memory across Kolkata hospitals before prescribing or ordering tests.",
      currentHospital: "Current Hospital",
      reasonForVisit: "Reason for Today's Visit",
      reasonPlaceholder: "e.g., High fever and throat infection",
      generateButton: "Generate 30-Second Briefing",
      generating: "Generating 30-Second Briefing...",
      cardTitle: "30-Second Clinical Handoff Card",
      criticalAllergies: "CRITICAL ALLERGIES",
      activeMedicines: "ACTIVE MEDICINES",
      recentLabTests: "RECENT LAB TESTS",
      keyPastVisits: "KEY PAST VISITS & CONTEXT",
      rawRecallHeading: "Geniffy Recall Source (<memory>)",
      clashTitle: "Check New Prescription or Lab Test",
      clashSubtitle:
        "Checks proposed medicines for allergy/drug-class conflicts (e.g., Amoxicillin vs. Penicillin) and checks lab tests for recent duplicates across hospitals.",
      clashPlaceholder: "e.g., Amoxicillin 500mg or CBC Blood Test",
      checkClashButton: "Run Clash Check",
      checkingClash: "Checking against <memory>...",
      redAllergyAlert: "RED ALLERGY CLASH ALERT",
      amberDuplicateAlert: "AMBER DUPLICATE TEST ALERT",
      clearAlert: "NO CLASH OR DUPLICATE DETECTED",
    },
    tab3: {
      title: "What Do You Remember? (Memory Control)",
      subtitle:
        "Inspect complete patient history recalled by Geniffy, correct/stop medicines, or erase all history.",
      refreshButton: "Refresh Remembered History",
      loading: "Loading patient memory...",
      contextHeading: "Complete Medical History (getAllMemories)",
      recordsHeading: "Individual Memory Facts",
      updateTitle: "Update / Stop Medicine",
      updateSubtitle:
        "Select a stored memory ID below (or enter one) to supersede an old prescription via correctMemory(), or log a factual change if no ID is selected.",
      memoryIdLabel: "Memory ID (optional for new stoppage note)",
      memoryIdPlaceholder: "e.g. 42",
      updatedTextLabel: "Updated / Stopped Medicine Statement",
      updatedTextPlaceholder:
        "e.g., Stopped Azithromycin 500mg on 2026-12-16; continued Metformin 500mg BD",
      applyCorrectionButton: "Update / Correct Memory",
      applyingCorrection: "Updating Memory...",
      selectToEdit: "Edit in Form",
      dangerTitle: "Right to Be Forgotten",
      dangerSubtitle:
        "Permanently deletes this patient's entire Geniffy memory space and all source records.",
      forgetButton: "Forget Me (Delete All History)",
      modalTitle: "Confirm Complete Patient Erasure",
      modalBody:
        "This will permanently call forget() on the patient's Geniffy space and erase every visit, allergy, medicine, and lab history. This cannot be undone.",
      modalConfirm: "Yes, Erase All History",
      modalCancel: "Cancel",
      forgetting: "Erasing Patient Space...",
    },
    common: {
      dismiss: "Dismiss",
      errorPrefix: "Error",
      noneRecorded: "Nothing is known about this patient yet.",
    },
    patientControls: {
      newPatientButton: "+ New Patient",
      copyIdButton: "Copy ID",
      copiedFeedback: "Copied!",
      healPIdLabel: "HealP ID",
      enterIdPlaceholder: "Enter HealP ID (e.g. subhashree_roy)",
      loadIdButton: "Load",
      loadedExternalBanner: "Loaded HealP ID",
      createdPatientBanner: "Created & selected custom patient",
      modalTitle: "Add New Patient",
      modalSubtitle:
        "Creates a private Geniffy memory space and saves this patient profile locally in your browser.",
      patientNameLabel: "Patient Name",
      patientNamePlaceholder: "e.g., Subhashree Roy",
      ageGenderLabel: "Age & Gender (optional)",
      ageGenderPlaceholder: "e.g., 42 / Female",
      modalConsentLabel:
        "I confirm this is test/consented data for a private Geniffy memory space",
      modalNameRequired: "Please enter a patient name.",
      modalConsentRequired:
        "Please confirm the mandatory consent checkbox before creating this patient.",
      modalSubmit: "Create Patient",
      modalCancel: "Cancel",
      invalidHealPIdError:
        "Enter a valid HealP ID using letters, numbers, underscores, dots, or hyphens.",
    },
    portal: {
      pageTitle: "Patient Entry Portal",
      pageSubtitle:
        "Register a new patient, open an existing HealP ID from another Kolkata hospital, or select a demo profile.",
      registerTitle: "Register New Patient",
      registerSubtitle:
        "Generates a clean HealP ID, saves the profile locally, and opens a private Geniffy memory space.",
      registerSubmit: "Create & Open Dashboard →",
      returningTitle: "Returning Patient (Enter HealP ID)",
      returningSubtitle:
        "At Hospital 2 or in an Incognito browser? Enter any existing HealP ID to recall their Geniffy memory immediately.",
      returningButton: "Open Patient Dashboard →",
      demoAndRecentTitle: "Demo & Recent Patients",
      demoAndRecentSubtitle:
        "Select a built-in demo profile or any custom patient registered in this browser.",
      demoBadge: "Demo",
      customBadge: "Custom",
      openCardCta: "Open Dashboard →",
      deleteButton: "Delete",
      deleteConfirmTitle: "Delete Patient Profile",
      deleteConfirmBody:
        "Permanently delete this patient profile and all their Geniffy medical history?",
      deleteConfirmButton: "Yes, Delete Permanently",
      deleteCancelButton: "Cancel",
      deletingLabel: "Deleting...",
      deletedSuccess: "Deleted patient profile and Geniffy history",
    },
    landing: {
      nav: {
        brandTagline: "Health Pillar",
        howItWorks: "How it works",
        security: "Security",
        faq: "FAQ",
        openPortal: "Open Portal",
      },
      heroHeadline: "One Portable Medical History Across Every Hospital.",
      heroSubheadline:
        "Carry one private HealP ID across hospitals so every consulting doctor opens with an accurate 30-second briefing—allergies, active medicines, and recent labs included.",
      heroCta: "Open Portal",
      phone: {
        headerTitle: "30-Second Briefing",
        patientName: "Patient Profile",
        patientId: "patient_id",
        allergyBannerTitle: "Severe Penicillin Allergy",
        allergyBannerDetail: "Anaphylaxis risk · Avoid Amoxicillin",
        medsLabel: "Active Medicines",
        medsValue: "Metformin 500mg",
        labsLabel: "Recent Lab",
        labsValue: "CBC Normal",
        chipSynced: "Synced from Primary Clinic",
        chipAllergy: "Allergy alert",
      },
      problems: [
        {
          title: "Paper files get lost",
          description:
            "OPD slips and discharge summaries are misplaced or damaged between hospital transfers.",
        },
        {
          title: "Tests get repeated",
          description:
            "Without prior reports on hand, doctors re-order blood panels and scans you already paid for.",
        },
        {
          title: "Allergies get missed",
          description:
            "Rushed consultations overlook critical drug allergies and trigger avoidable reactions.",
        },
      ],
      howItWorksHeading: "How HealP Works",
      howItWorksSubheading:
        "Three straightforward steps from first clinic intake to safe follow-up care.",
      threeSteps: [
        {
          step: "01",
          title: "Capture Any Visit",
          description:
            "Enter visit notes manually or snap a photo of a handwritten prescription or lab report.",
          visualLabel: "Prescription Camera Frame",
        },
        {
          step: "02",
          title: "Carry One ID",
          description:
            "Your records stay linked to one private HealP ID across every clinic and hospital.",
          visualLabel: "Portable HealP ID",
        },
        {
          step: "03",
          title: "Safer Consultations",
          description:
            "Your next doctor sees a 30-second briefing with instant allergy and duplicate-test checks.",
          visualLabel: "30-Sec Doctor Briefing",
        },
      ],
      interactiveDemo: {
        heading: "See Continuity in Action",
        subheading:
          "Toggle between Visit 1 at Primary Clinic and Visit 2 at Referral Hospital three weeks later.",
        visit1Tab: "Visit 1 (Primary Clinic)",
        visit2Tab: "Visit 2 (Referral Hospital)",
        rxTitle: "OPD Prescription Slip",
        rxHospital: "Primary Clinic · Medicine OPD",
        rxDate: "Date: 24 Nov 2026",
        rxLines: [
          "Allergy: Severe Penicillin Allergy",
          "Rx: Tab Metformin 500mg BD",
          "Lab: CBC Blood Test — Normal",
        ],
        rxScanning: "Scanning prescription...",
        visit1Badge: "Saved to Private Memory",
        visit1Allergy: "Severe Penicillin Allergy",
        visit1Lab: "CBC Blood Test — Normal (Primary Clinic)",
        visit1Med: "Metformin 500mg BD",
        visit2Badge: "30-Second Doctor Briefing",
        visit2BriefingTitle: "Referral Hospital · 3 Weeks Later",
        visit2ClashAlert:
          "Allergy Clash Blocked: Amoxicillin conflicts with Severe Penicillin Allergy",
        visit2DuplicateNote: "CBC already completed at Primary Clinic (24 Nov)",
        visit2MedsNote: "Active Medicine: Metformin 500mg BD",
      },
      hospitalFlow: {
        heading: "Seamless Hospital-to-Hospital Continuity",
        subheading:
          "Verified medical facts follow the patient—without paper folders.",
        fromHospital: "Primary Clinic",
        centerHub: "HealP ID patient_id",
        toHospital: "Referral Hospital",
        chip1: "Penicillin Allergy",
        chip2: "CBC · Metformin 500mg",
      },
      tagsBoardLabel: "BUILT FOR REAL HOSPITAL WORKFLOWS",
      whoItsFor: {
        heading: "Who HealP Is Built For",
        tabs: [
          {
            id: "patients",
            label: "Patients",
            headline: "Never re-explain your history from scratch.",
            benefit:
              "Walk into any OPD or emergency ward with one HealP ID so your allergies, medicines, and lab history are ready on day one.",
          },
          {
            id: "doctors",
            label: "Doctors",
            headline: "A 30-second briefing before writing the prescription.",
            benefit:
              "Spot critical drug-class clashes like Amoxicillin vs. Penicillin and avoid repeating recent blood panels in busy OPDs.",
          },
          {
            id: "hospitals",
            label: "Hospitals",
            headline: "Fewer medication errors and faster triage.",
            benefit:
              "Give incoming referral teams structured continuity across primary clinics, diagnostic labs, and referral hospitals without heavy EMR lock-in.",
          },
        ],
      },
      security: {
        heading: "Security & Patient Control",
        subheading:
          "Every record lives in an isolated per-patient memory space under explicit consent.",
        items: [
          {
            title: "Encrypted Private Storage",
            description:
              "Each patient gets an isolated private memory space separated by their HealP ID.",
          },
          {
            title: "Patient-Controlled Access",
            description:
              "Review everything stored, update stopped medicines, or erase history completely with one click.",
          },
          {
            title: "Consent Before Sharing",
            description:
              "No clinical visit or prescription note is saved without explicit patient consent confirmation.",
          },
        ],
      },
      faq: {
        heading: "Frequently Asked Questions",
        items: [
          {
            question: "Is my data safe?",
            answer:
              "Yes. Every patient's records are stored in an isolated server-side memory space tied to their HealP ID, and API keys are never exposed in the browser.",
          },
          {
            question: "Who can see my records?",
            answer:
              "Only clinicians or caregivers to whom you share your HealP ID can retrieve your continuity briefing, and you can delete your entire space anytime.",
          },
          {
            question: "Does it work with Bangla prescriptions?",
            answer:
              "Yes. Both the HealP portal and clinical briefings support English and বাংলা, and prescription photo scanning reads bilingual clinic slips.",
          },
          {
            question: "Is it free?",
            answer:
              "Yes—the HealP portal is free for patients and doctors to record visits, scan prescriptions, and generate 30-second safety briefings.",
          },
          {
            question: "What if I lose my phone?",
            answer:
              "Your records are not locked inside one device. Simply enter your HealP ID (for example, ramesh_das) on any clinic computer or phone to retrieve your history.",
          },
        ],
      },
      finalCta: {
        headline: "Ready for safer, paper-free hospital visits?",
        button: "Open HealP Portal",
        reassurance: "Consent-first · Isolated per patient · Instant erasure anytime",
      },
      footer: {
        productTitle: "Product",
        productLinks: ["How it works", "Security", "FAQ", "Open Portal"],
        companyTitle: "Company",
        companyLinks: ["About HealP", "Kolkata Care Network", "Contact"],
        legalTitle: "Legal",
        legalLinks: ["Privacy Notice", "Patient Consent Policy", "Data Erasure"],
        supportEmail: "support@healp.in",
        privacyNote:
          "Built with strict consent controls and per-patient memory isolation.",
        copyright: "© 2026 HealP · Health Pillar",
      },
    },
  },
  bn: {
    homeLink: "← হোম",
    switchPatientLink: "← রোগী পরিবর্তন",
    brandTitle: "HealP",
    brandSubtitle: "হেলথ পিলার · কলকাতার হাসপাতালগুলোর মধ্যে চিকিৎসা ধারাবাহিকতা",
    demoOnlyBadge: "শুধুমাত্র টেস্ট / ডেমো ডেটা",
    patientLabel: "রোগী নির্বাচন",
    consentLabel:
      "ধারাবাহিক চিকিৎসার তথ্য সংরক্ষণ ও দেখার জন্য রোগীর সম্মতি (Consent) নিশ্চিত করা হয়েছে।",
    consentRequiredWarning:
      "তথ্য সংরক্ষণ বা সংশোধন করার আগে উপরের বারে রোগীর সম্মতি (Consent) চেকবক্সে টিক দিন।",
    languageLabel: "ভাষা",
    geniffyConfigured: "Geniffy মেমোরি প্রস্তুত",
    geniffyMissing: "GENIFFY_API_KEY নেই",
    geminiConfigured: "Gemini AI প্রস্তুত",
    geminiMissing: "GEMINI_API_KEY নেই",
    tabs: {
      record: "১. হাসপাতালের ভিজিট সংরক্ষণ",
      briefing: "২. ৩০-সেকেন্ড ডাক্তার ব্রিফিং ও ক্ল্যাশ চেক",
      memory: "৩. কী কী মনে রাখা হয়েছে? (মেমোরি নিয়ন্ত্রণ)",
    },
    tab1: {
      title: "হাসপাতালের ভিজিট সংরক্ষণ করুন",
      subtitle:
        "Geniffy রোগী মেমোরিতে শুধুমাত্র প্রকৃত ভিজিট তথ্য সংরক্ষণ করুন। AI অনুমান কখনোই স্বয়ংক্রিয়ভাবে সেভ হয় না।",
      uploadTitle: "প্রেসক্রিপশন / ল্যাব রিপোর্ট ফটো অটো-ফিল (Gemini Vision)",
      uploadButton: "প্রেসক্রিপশন / ল্যাব রিপোর্টের ছবি আপলোড করুন",
      uploading: "Gemini Vision দিয়ে ছবি পড়া হচ্ছে...",
      uploadHint:
        "ছবিটি Gemini Vision (gemini-3.5-flash-lite)-এ পাঠিয়ে নিচের ঘরগুলো পূরণ করা হবে; সেভ করার আগে যাচাই করুন।",
      aiDraftNotice:
        "আপলোড করা ছবি থেকে ফর্মটি পূরণ করা হয়েছে। সেভ করার আগে প্রতিটি তথ্য যাচাই করুন।",
      loadSampleButton: "ডেমো ভিজিট পূরণ করুন",
      quickFillDemoButton: "দ্রুত ডেমো ডেটা পূরণ",
      hospitalName: "হাসপাতালের নাম",
      visitDate: "ভিজিটের তারিখ",
      diagnosis: "রোগ নির্ণয় (Diagnosis)",
      medicines: "ওষুধ ও মাত্রা (Medicines & Doses)",
      allergies: "অ্যালার্জি (Allergies)",
      labTests: "সম্পন্ন ল্যাব টেস্ট (Lab Tests Done)",
      saveVisit: "ভিজিট সেভ করুন",
      saving: "Geniffy-তে সেভ হচ্ছে...",
      factualOnlyNote:
        "শুধুমাত্র যাচাইকৃত প্রকৃত ভিজিট তথ্য remember()-এর মাধ্যমে সেভ হয়।",
      savedSuccess: "রোগীর মেমোরিতে ভিজিট তথ্য সফলভাবে সংরক্ষিত হয়েছে।",
    },
    tab2: {
      title: "৩০-সেকেন্ড ডাক্তার ব্রিফিং ও ক্ল্যাশ চেকার",
      subtitle:
        "নতুন ওষুধ বা টেস্ট লেখার আগে কলকাতার অন্যান্য হাসপাতালের পূর্ববর্তী তথ্য দেখুন।",
      currentHospital: "বর্তমান হাসপাতাল",
      reasonForVisit: "আজকের ভিজিটের কারণ",
      reasonPlaceholder: "যেমন: তীব্র জ্বর ও গলা ব্যথা",
      generateButton: "৩০-সেকেন্ড ব্রিফিং তৈরি করুন",
      generating: "৩০-সেকেন্ড ব্রিফিং তৈরি হচ্ছে...",
      cardTitle: "৩০-সেকেন্ড ক্লিনিক্যাল হ্যান্ডঅফ কার্ড",
      criticalAllergies: "গুরুত্বপূর্ণ অ্যালার্জি (CRITICAL ALLERGIES)",
      activeMedicines: "চলমান ওষুধ (ACTIVE MEDICINES)",
      recentLabTests: "সাম্প্রতিক ল্যাব টেস্ট (RECENT LAB TESTS)",
      keyPastVisits: "পূর্ববর্তী ভিজিট ও প্রেক্ষাপট (KEY PAST VISITS)",
      rawRecallHeading: "Geniffy রিকল উৎস (<memory>)",
      clashTitle: "নতুন প্রেসক্রিপশন বা ল্যাব টেস্ট যাচাই করুন",
      clashSubtitle:
        "নতুন ওষুধে অ্যালার্জি/ড্রাগ-ক্লাস ক্ল্যাশ (যেমন: Amoxicillin বনাম Penicillin) এবং অন্য হাসপাতালে সম্প্রতি একই ল্যাব টেস্ট হয়েছে কিনা যাচাই করে।",
      clashPlaceholder: "যেমন: Amoxicillin বা CBC Blood Test",
      checkClashButton: "ক্ল্যাশ চেক করুন",
      checkingClash: "<memory> যাচাই করা হচ্ছে...",
      redAllergyAlert: "লাল অ্যালার্জি ক্ল্যাশ সতর্কতা (RED ALLERGY CLASH ALERT)",
      amberDuplicateAlert:
        "অ্যাম্বার ডুপ্লিকেট টেস্ট সতর্কতা (AMBER DUPLICATE TEST ALERT)",
      clearAlert: "কোনো অ্যালার্জি ক্ল্যাশ বা ডুপ্লিকেট টেস্ট পাওয়া যায়নি",
    },
    tab3: {
      title: "কী কী মনে রাখা হয়েছে? (মেমোরি নিয়ন্ত্রণ)",
      subtitle:
        "Geniffy-তে সংরক্ষিত সম্পূর্ণ চিকিৎসা ইতিহাস দেখুন, ওষুধ পরিবর্তন/বন্ধ করুন অথবা সম্পূর্ণ তথ্য মুছে ফেলুন।",
      refreshButton: "সংরক্ষিত ইতিহাস রিফ্রেশ করুন",
      loading: "রোগীর মেমোরি লোড হচ্ছে...",
      contextHeading: "সম্পূর্ণ চিকিৎসা ইতিহাস (getAllMemories)",
      recordsHeading: "সংরক্ষিত পৃথক মেমোরি তথ্য",
      updateTitle: "ওষুধ আপডেট / বন্ধ করুন",
      updateSubtitle:
        "পূর্ববর্তী তথ্য সংশোধন করতে নিচের একটি মেমোরি ID নির্বাচন করুন (correctMemory), অথবা নতুন পরিবর্তন নথিভুক্ত করুন।",
      memoryIdLabel: "মেমোরি ID (নতুন নোটের ক্ষেত্রে ঐচ্ছিক)",
      memoryIdPlaceholder: "যেমন: 42",
      updatedTextLabel: "আপডেট / বন্ধ করা ওষুধের বিবরণ",
      updatedTextPlaceholder:
        "যেমন: ১৬/১২/২০২৬ তারিখে Azithromycin 500mg বন্ধ করা হয়েছে; Metformin 500mg BD চলমান",
      applyCorrectionButton: "মেমোরি আপডেট / সংশোধন করুন",
      applyingCorrection: "মেমোরি আপডেট হচ্ছে...",
      selectToEdit: "সংশোধন করুন",
      dangerTitle: "সম্পূর্ণ তথ্য মুছে ফেলার অধিকার",
      dangerSubtitle:
        "এই রোগীর সম্পূর্ণ Geniffy মেমোরি স্পেস এবং সব পূর্ববর্তী ভিজিট স্থায়ীভাবে মুছে ফেলবে।",
      forgetButton: "আমাকে ভুলে যান (সব ইতিহাস মুছুন)",
      modalTitle: "রোগীর সম্পূর্ণ ইতিহাস মুছে ফেলার নিশ্চিতকরণ",
      modalBody:
        "এটি Geniffy-তে forget() কল করে রোগীর সব ভিজিট, অ্যালার্জি, ওষুধ এবং ল্যাব টেস্টের ইতিহাস স্থায়ীভাবে মুছে ফেলবে। এটি আর ফিরিয়ে আনা যাবে না।",
      modalConfirm: "হ্যাঁ, সব ইতিহাস মুছে ফেলুন",
      modalCancel: "বাতিল করুন",
      forgetting: "মেমোরি মুছে ফেলা হচ্ছে...",
    },
    common: {
      dismiss: "বন্ধ করুন",
      errorPrefix: "ত্রুটি",
      noneRecorded: "Nothing is known about this patient yet.",
    },
    patientControls: {
      newPatientButton: "+ নতুন রোগী",
      copyIdButton: "ID কপি",
      copiedFeedback: "কপি হয়েছে!",
      healPIdLabel: "HealP ID",
      enterIdPlaceholder: "HealP ID লিখুন (যেমন: subhashree_roy)",
      loadIdButton: "লোড",
      loadedExternalBanner: "HealP ID লোড হয়েছে",
      createdPatientBanner: "নতুন রোগী তৈরি ও নির্বাচিত হয়েছে",
      modalTitle: "নতুন রোগী যোগ করুন",
      modalSubtitle:
        "একটি ব্যক্তিগত Geniffy মেমোরি স্পেস তৈরি করে এবং ব্রাউজারে রোগীর প্রোফাইল সংরক্ষণ করে।",
      patientNameLabel: "রোগীর নাম",
      patientNamePlaceholder: "যেমন: সুভশ্রী রায় (Subhashree Roy)",
      ageGenderLabel: "বয়স ও লিঙ্গ (ঐচ্ছিক)",
      ageGenderPlaceholder: "যেমন: ৪২ / মহিলা",
      modalConsentLabel:
        "আমি নিশ্চিত করছি যে এটি একটি ব্যক্তিগত Geniffy মেমোরি স্পেসের জন্য টেস্ট/সম্মতিপ্রাপ্ত ডেটা",
      modalNameRequired: "অনুগ্রহ করে রোগীর নাম লিখুন।",
      modalConsentRequired:
        "রোগী তৈরি করার আগে অনুগ্রহ করে বাধ্যতামূলক সম্মতি চেকবক্সে টিক দিন।",
      modalSubmit: "রোগী তৈরি করুন",
      modalCancel: "বাতিল করুন",
      invalidHealPIdError:
        "সঠিক HealP ID লিখুন (ইংরেজি অক্ষর, সংখ্যা, আন্ডারস্কোর, ডট বা হাইফেন)।",
    },
    portal: {
      pageTitle: "রোগী প্রবেশ পোর্টাল",
      pageSubtitle:
        "নতুন রোগী নিবন্ধন করুন, অন্য হাসপাতালের বিদ্যমান HealP ID খুলুন অথবা একটি ডেমো প্রোফাইল বেছে নিন।",
      registerTitle: "নতুন রোগী নিবন্ধন করুন",
      registerSubtitle:
        "একটি পরিচ্ছন্ন HealP ID তৈরি করে, স্থানীয়ভাবে সংরক্ষণ করে এবং ব্যক্তিগত Geniffy মেমোরি স্পেস খোলে।",
      registerSubmit: "তৈরি করুন ও ড্যাশবোর্ড খুলুন →",
      returningTitle: "প্রত্যাবর্তনকারী রোগী (HealP ID লিখুন)",
      returningSubtitle:
        "অন্য হাসপাতালে বা Incognito ব্রাউজারে? তাৎক্ষণিকভাবে Geniffy মেমোরি দেখতে যেকোনো বিদ্যমান HealP ID লিখুন।",
      returningButton: "রোগীর ড্যাশবোর্ড খুলুন →",
      demoAndRecentTitle: "ডেমো ও সাম্প্রতিক রোগী",
      demoAndRecentSubtitle:
        "একটি বিল্ট-ইন ডেমো প্রোফাইল বা এই ব্রাউজারে নিবন্ধিত কাস্টম রোগী নির্বাচন করুন।",
      demoBadge: "ডেমো",
      customBadge: "কাস্টম",
      openCardCta: "ড্যাশবোর্ড খুলুন →",
      deleteButton: "মুছুন",
      deleteConfirmTitle: "রোগীর প্রোফাইল মুছুন",
      deleteConfirmBody:
        "এই রোগীর প্রোফাইল এবং তার সম্পূর্ণ Geniffy চিকিৎসা ইতিহাস কি স্থায়ীভাবে মুছে ফেলবেন?",
      deleteConfirmButton: "হ্যাঁ, স্থায়ীভাবে মুছুন",
      deleteCancelButton: "বাতিল করুন",
      deletingLabel: "মুছে ফেলা হচ্ছে...",
      deletedSuccess: "রোগীর প্রোফাইল ও Geniffy ইতিহাস মুছে ফেলা হয়েছে",
    },
    landing: {
      nav: {
        brandTagline: "হেলথ পিলার",
        howItWorks: "কীভাবে কাজ করে",
        security: "সুরক্ষা",
        faq: "প্রশ্নোত্তর",
        openPortal: "পোর্টাল খুলুন",
      },
      heroHeadline: "প্রতিটি হাসপাতালের জন্য একটি বহনযোগ্য চিকিৎসা ইতিহাস।",
      heroSubheadline:
        "যেকোনো হাসপাতালে আপনার প্রাইভেট HealP ID সাথে নিয়ে যান যাতে প্রতিটি ডাক্তার শুরু থেকেই ৩০-সেকেন্ডের স্পষ্ট ব্রিফিং পান—অ্যালার্জি, চলমান ওষুধ এবং সাম্প্রতিক ল্যাব রিপোর্ট সহ।",
      heroCta: "পোর্টাল খুলুন",
      phone: {
        headerTitle: "৩০-সেকেন্ড ব্রিফিং",
        patientName: "রোগীর প্রোফাইল",
        patientId: "patient_id",
        allergyBannerTitle: "তীব্র Penicillin অ্যালার্জি",
        allergyBannerDetail: "অ্যানাফিল্যাক্সিস ঝুঁকি · Amoxicillin এড়িয়ে চলুন",
        medsLabel: "চলমান ওষুধ",
        medsValue: "Metformin 500mg",
        labsLabel: "সাম্প্রতিক ল্যাব",
        labsValue: "CBC Normal",
        chipSynced: "প্রাথমিক ক্লিনিক থেকে সিঙ্ক করা",
        chipAllergy: "অ্যালার্জি সতর্কতা",
      },
      problems: [
        {
          title: "কাগজের ফাইল হারিয়ে যায়",
          description:
            "এক হাসপাতাল থেকে অন্য হাসপাতালে যাওয়ার সময় OPD স্লিপ ও ডিসচার্জ সামারি প্রায়ই হারিয়ে বা নষ্ট হয়ে যায়।",
        },
        {
          title: "একই টেস্ট বারবার হয়",
          description:
            "পূর্ববর্তী রিপোর্ট না থাকায় ডাক্তাররা আগে করা রক্ত পরীক্ষা ও স্ক্যান আবার করাতে বলেন।",
        },
        {
          title: "অ্যালার্জি চোখ এড়িয়ে যায়",
          description:
            "ব্যস্ত OPD-তে গুরুত্বপূর্ণ ওষুধের অ্যালার্জি বাদ পড়ে বিপজ্জনক প্রতিক্রিয়া হতে পারে।",
        },
      ],
      howItWorksHeading: "HealP কীভাবে কাজ করে",
      howItWorksSubheading:
        "প্রথম ভিজিট থেকে নিরাপদ পরবর্তী চিকিৎসা পর্যন্ত সহজ তিনটি ধাপ।",
      threeSteps: [
        {
          step: "০১",
          title: "যেকোনো ভিজিট সংরক্ষণ",
          description:
            "ভিজিটের তথ্য লিখুন অথবা হাতে লেখা প্রেসক্রিপশন বা ল্যাব রিপোর্টের ছবি তুলুন।",
          visualLabel: "প্রেসক্রিপশন ক্যামেরা ফ্রেম",
        },
        {
          step: "০২",
          title: "একটি ID সাথে রাখুন",
          description:
            "আপনার সমস্ত রেকর্ড যেকোনো ক্লিনিক ও হাসপাতালে একটি প্রাইভেট HealP ID-তে সুরক্ষিত থাকে।",
          visualLabel: "বহনযোগ্য HealP ID",
        },
        {
          step: "০৩",
          title: "নিরাপদ পরামর্শ",
          description:
            "পরবর্তী ডাক্তার তাৎক্ষণিক ৩০-সেকেন্ডের ব্রিফিং ও অ্যালার্জি-ডুপ্লিকেট সতর্কতা পান।",
          visualLabel: "৩০-সেকেন্ড ডাক্তার ব্রিফিং",
        },
      ],
      interactiveDemo: {
        heading: "ধারাবাহিক চিকিৎসা সরাসরি দেখুন",
        subheading:
          "প্রাথমিক ক্লিনিকে ভিজিট ১ এবং ৩ সপ্তাহ পর রেফারেল হাসপাতালে ভিজিট ২-এর মধ্যে পরিবর্তন করে দেখুন।",
        visit1Tab: "ভিজিট ১ (প্রাথমিক ক্লিনিক)",
        visit2Tab: "ভিজিট ২ (রেফারেল হাসপাতাল)",
        rxTitle: "OPD প্রেসক্রিপশন স্লিপ",
        rxHospital: "প্রাথমিক ক্লিনিক · মেডিসিন OPD",
        rxDate: "তারিখ: ২৪ নভেম্বর ২০২৬",
        rxLines: [
          "অ্যালার্জি: তীব্র Penicillin অ্যালার্জি",
          "Rx: Tab Metformin 500mg BD",
          "ল্যাব: CBC Blood Test — স্বাভাবিক",
        ],
        rxScanning: "প্রেসক্রিপশন স্ক্যান হচ্ছে...",
        visit1Badge: "প্রাইভেট মেমোরিতে সংরক্ষিত",
        visit1Allergy: "তীব্র Penicillin অ্যালার্জি",
        visit1Lab: "CBC Blood Test — স্বাভাবিক (প্রাথমিক ক্লিনিক)",
        visit1Med: "Metformin 500mg BD",
        visit2Badge: "৩০-সেকেন্ড ডাক্তার ব্রিফিং",
        visit2BriefingTitle: "রেফারেল হাসপাতাল · ৩ সপ্তাহ পর",
        visit2ClashAlert:
          "অ্যালার্জি ক্ল্যাশ ব্লক: Amoxicillin ও তীব্র Penicillin অ্যালার্জির সংঘাত",
        visit2DuplicateNote: "CBC ইতিমধ্যেই প্রাথমিক ক্লিনিকে সম্পন্ন হয়েছে (২৪ নভে)",
        visit2MedsNote: "চলমান ওষুধ: Metformin 500mg BD",
      },
      hospitalFlow: {
        heading: "এক হাসপাতাল থেকে অন্য হাসপাতালে নিরবচ্ছিন্ন প্রবাহ",
        subheading:
          "কাগজের ফোল্ডার ছাড়াই যাচাইকৃত চিকিৎসা তথ্য রোগীর সাথে পৌঁছায়।",
        fromHospital: "প্রাথমিক ক্লিনিক",
        centerHub: "HealP ID patient_id",
        toHospital: "রেফারেল হাসপাতাল",
        chip1: "Penicillin অ্যালার্জি",
        chip2: "CBC · Metformin 500mg",
      },
      tagsBoardLabel: "বাস্তব হাসপাতালের কাজের জন্য নির্মিত",
      whoItsFor: {
        heading: "কাদের জন্য HealP",
        tabs: [
          {
            id: "patients",
            label: "রোগী",
            headline: "প্রতিবার শুরু থেকে সব ইতিহাস বলতে হবে না।",
            benefit:
              "একটি HealP ID নিয়ে যেকোনো OPD বা জরুরি বিভাগে যান—আপনার অ্যালার্জি, ওষুধ ও ল্যাব ইতিহাস প্রথম থেকেই প্রস্তুত থাকে।",
          },
          {
            id: "doctors",
            label: "ডাক্তার",
            headline: "প্রেসক্রিপশন লেখার আগে ৩০-সেকেন্ডের স্পষ্ট ব্রিফিং।",
            benefit:
              "ব্যস্ত OPD-তে Amoxicillin বনাম Penicillin-এর মতো ড্রাগ-ক্লাস সংঘাত ধরুন এবং সাম্প্রতিক রক্ত পরীক্ষা পুনরাবৃত্তি এড়ান।",
          },
          {
            id: "hospitals",
            label: "হাসপাতাল",
            headline: "ওষুধের ভুল কমবে ও দ্রুত ট্রায়াজ হবে।",
            benefit:
              "জটিল EMR ছাড়াই যেকোনো প্রাথমিক ক্লিনিক, ডায়াগনস্টিক ল্যাব এবং রেফারেল হাসপাতালের টিমকে সংগঠিত তথ্য দিন।",
          },
        ],
      },
      security: {
        heading: "সুরক্ষা ও রোগীর নিয়ন্ত্রণ",
        subheading:
          "প্রতিটি রেকর্ড রোগীর স্পষ্ট সম্মতিতে আলাদা প্রাইভেট মেমোরি স্পেসে থাকে।",
        items: [
          {
            title: "এনক্রিপ্টেড প্রাইভেট স্টোরেজ",
            description:
              "প্রতিটি রোগীর তথ্য তাদের HealP ID দ্বারা পৃথক করা একটি প্রাইভেট মেমোরি স্পেসে থাকে।",
          },
          {
            title: "রোগী-নিয়ন্ত্রিত অ্যাক্সেস",
            description:
              "সংরক্ষিত সব তথ্য দেখুন, বন্ধ হওয়া ওষুধ আপডেট করুন বা এক ক্লিকে সম্পূর্ণ ইতিহাস মুছে ফেলুন।",
          },
          {
            title: "শেয়ার করার আগে সম্মতি",
            description:
              "রোগীর স্পষ্ট সম্মতি (Consent) ছাড়া কোনো ভিজিট বা প্রেসক্রিপশন তথ্য সংরক্ষিত হয় না।",
          },
        ],
      },
      faq: {
        heading: "সাধারণ জিজ্ঞাসা",
        items: [
          {
            question: "আমার তথ্য কি নিরাপদ?",
            answer:
              "হ্যাঁ। প্রতিটি রোগীর তথ্য তাদের HealP ID-এর সাথে যুক্ত আলাদা সার্ভার-সাইড মেমোরি স্পেসে সংরক্ষিত থাকে এবং ব্রাউজারে কোনো API কী প্রকাশ হয় না।",
          },
          {
            question: "আমার রেকর্ড কারা দেখতে পারেন?",
            answer:
              "শুধুমাত্র আপনি যাদের সাথে আপনার HealP ID শেয়ার করবেন সেই ডাক্তার বা পরিচর্যাকারীরাই আপনার ব্রিফিং দেখতে পারবেন, এবং আপনি যেকোনো সময় সব মুছে ফেলতে পারবেন।",
          },
          {
            question: "এটি কি বাংলা প্রেসক্রিপশনে কাজ করে?",
            answer:
              "হ্যাঁ। HealP পোর্টাল ও ক্লিনিক্যাল ব্রিফিং English এবং বাংলা উভয় ভাষাতেই কাজ করে এবং প্রেসক্রিপশন স্ক্যানার দ্বিভাষিক স্লিপ পড়তে পারে।",
          },
          {
            question: "এটি কি বিনামূল্যে ব্যবহার করা যায়?",
            answer:
              "হ্যাঁ—রোগী ও ডাক্তারদের ভিজিট সংরক্ষণ, প্রেসক্রিপশন স্ক্যান এবং ৩০-সেকেন্ডের সুরক্ষা ব্রিফিং তৈরির জন্য HealP পোর্টাল বিনামূল্যে ব্যবহারযোগ্য।",
          },
          {
            question: "ফোন হারিয়ে গেলে কী হবে?",
            answer:
              "আপনার চিকিৎসা ইতিহাস একটি ফোনে আটকে থাকে না। যেকোনো ক্লিনিকের কম্পিউটার বা ফোনে আপনার HealP ID (যেমন ramesh_das) দিলেই তথ্য পাওয়া যাবে।",
          },
        ],
      },
      finalCta: {
        headline: "নিরাপদ, কাগজবিহীন হাসপাতালের ভিজিটের জন্য প্রস্তুত?",
        button: "HealP পোর্টাল খুলুন",
        reassurance:
          "সম্মতি-প্রথম · প্রতিটি রোগীর আলাদা স্পেস · যেকোনো সময় সম্পূর্ণ মুছে ফেলার সুবিধা",
      },
      footer: {
        productTitle: "প্রোডাক্ট",
        productLinks: ["কীভাবে কাজ করে", "সুরক্ষা", "প্রশ্নোত্তর", "পোর্টাল খুলুন"],
        companyTitle: "সংস্থা",
        companyLinks: ["HealP সম্পর্কে", "কলকাতা কেয়ার নেটওয়ার্ক", "যোগাযোগ"],
        legalTitle: "আইনি",
        legalLinks: ["গোপনীয়তা নীতি", "রোগী সম্মতি নীতি", "ডেটা অপসারণ"],
        supportEmail: "support@healp.in",
        privacyNote:
          "কঠোর সম্মতি নিয়ন্ত্রণ এবং প্রতিটি রোগীর পৃথক মেমোরি বিচ্ছিন্নতা সহ নির্মিত।",
        copyright: "© ২০২৬ HealP · হেলথ পিলার",
      },
    },
  },
};
