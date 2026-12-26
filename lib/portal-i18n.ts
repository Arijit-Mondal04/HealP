import type { Language } from "@/lib/i18n";

export interface PortalDictionary {
  header: {
    home: string;
    demoBadge: string;
  };
  modeSwitch: {
    alreadyHaveId: string;
    loginAction: string;
    newToHealP: string;
    createAction: string;
  };
  reassurancePanel: {
    title: string;
    points: Array<{
      title: string;
      description: string;
    }>;
  };
  stepper: {
    stepOf: string;
    steps: [string, string, string, string];
  };
  step1: {
    heading: string;
    subheading: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    fullNameHelper: string;
    fullNameError: string;
    dobLabel: string;
    dobHelper: string;
    dobError: string;
    sexLabel: string;
    sexOptions: {
      male: string;
      female: string;
      other: string;
    };
    sexError: string;
    languageLabel: string;
    optionalToggle: string;
    guardianLabel: string;
    guardianPlaceholder: string;
    localityLabel: string;
    localityPlaceholder: string;
    bloodGroupLabel: string;
    bloodGroupPlaceholder: string;
    allergiesLabel: string;
    allergiesPlaceholder: string;
    allergiesAdd: string;
    emergencyLabel: string;
    emergencyPlaceholder: string;
    abhaLabel: string;
    abhaPlaceholder: string;
    continueButton: string;
    trustNote: string;
  };
  step2: {
    heading: string;
    subheading: string;
    mobileLabel: string;
    mobilePlaceholder: string;
    mobileHelper: string;
    mobileError: string;
    sendOtpButton: string;
    resendCountdownPrefix: string;
    resendOtpButton: string;
    otpLabel: string;
    otpDemoNote: string;
    otpError: string;
    verifyButton: string;
    backButton: string;
  };
  step3: {
    heading: string;
    subheading: string;
    matchTitle: string;
    ageUnit: string;
    confirmExisting: string;
    createNew: string;
    backButton: string;
  };
  step4: {
    heading: string;
    subheading: string;
    consentLabel: string;
    privacyPolicyLink: string;
    consentError: string;
    createButton: string;
    backButton: string;
    privacyModalTitle: string;
    privacyModalPoints: string[];
    privacyModalClose: string;
  };
  success: {
    heading: string;
    subheading: string;
    badgeLabel: string;
    copyButton: string;
    copiedFeedback: string;
    footerLine: string;
    openDashboard: string;
    saveIdCard: string;
    registerAnother: string;
  };
  login: {
    heading: string;
    subheading: string;
    identifierLabel: string;
    identifierPlaceholder: string;
    identifierHelper: string;
    identifierInvalidError: string;
    mobileNotFoundError: string;
    sendOtpButton: string;
    lockNote: string;
    verifyAndOpenButton: string;
    changeIdentifier: string;
    scanQrButton: string;
    scannedPrefix: string;
  };
  demoDrawer: {
    triggerLabel: string;
    badge: string;
    demoTag: string;
    savedTag: string;
    openAction: string;
    deleteAction: string;
    deleteModalTitle: string;
    deleteModalBody: string;
    deleteConfirm: string;
    deleteCancel: string;
    deleting: string;
    deletedPrefix: string;
  };
}

export const PORTAL_COPY: Record<Language, PortalDictionary> = {
  en: {
    header: {
      home: "Home",
      demoBadge: "TEST / DEMO DATA ONLY",
    },
    modeSwitch: {
      alreadyHaveId: "Already have a HealP ID?",
      loginAction: "Log in",
      newToHealP: "New to HealP?",
      createAction: "Create HealP ID",
    },
    reassurancePanel: {
      title: "Built around your privacy",
      points: [
        {
          title: "Private by default",
          description:
            "Every profile lives in an isolated space tied strictly to your HealP ID.",
        },
        {
          title: "You control access",
          description:
            "Nothing is shared unless you approve it or open your profile.",
        },
        {
          title: "Works in বাংলা & English",
          description:
            "Switch languages anytime for forms, briefings, and safety alerts.",
        },
      ],
    },
    stepper: {
      stepOf: "Step",
      steps: ["Basic details", "Verify mobile", "Profile check", "Consent"],
    },
    step1: {
      heading: "Create your portable HealP ID",
      subheading:
        "Carry allergies, medicines, and lab summaries safely between any clinic or hospital.",
      fullNameLabel: "Full name",
      fullNamePlaceholder: "e.g. Anirban Chatterjee",
      fullNameHelper: "As printed on your ID or prescription",
      fullNameError: "Please enter your full name.",
      dobLabel: "Date of birth",
      dobHelper: "Used to tell patients with the same name apart",
      dobError: "Please select your date of birth.",
      sexLabel: "Sex",
      sexOptions: {
        male: "Male",
        female: "Female",
        other: "Other",
      },
      sexError: "Please select your sex.",
      languageLabel: "Preferred language",
      optionalToggle: "Add more details now (Optional — add later)",
      guardianLabel: "Father's / Spouse's / Guardian's name",
      guardianPlaceholder: "Optional guardian name",
      localityLabel: "Locality or PIN code",
      localityPlaceholder: "e.g. Salt Lake or 700091",
      bloodGroupLabel: "Blood group",
      bloodGroupPlaceholder: "Select blood group",
      allergiesLabel: "Known allergies",
      allergiesPlaceholder: "e.g. Penicillin (press Enter or Add)",
      allergiesAdd: "Add",
      emergencyLabel: "Emergency contact",
      emergencyPlaceholder: "Name or 10-digit phone number",
      abhaLabel: "ABHA number",
      abhaPlaceholder: "Optional 14-digit ABHA ID",
      continueButton: "Continue",
      trustNote: "Your records are shared only with doctors you approve.",
    },
    step2: {
      heading: "Verify your mobile number",
      subheading:
        "Used to protect your HealP ID and help recover access if you misplace your card.",
      mobileLabel: "Mobile number",
      mobilePlaceholder: "98300 00000",
      mobileHelper: "Enter a 10-digit Indian mobile number.",
      mobileError: "Please enter a valid 10-digit mobile number.",
      sendOtpButton: "Send OTP",
      resendCountdownPrefix: "Resend OTP in",
      resendOtpButton: "Resend OTP",
      otpLabel: "Enter 6-digit OTP",
      otpDemoNote: "Demo mode: enter any 6 digits, e.g. 123456",
      otpError: "Please enter all 6 digits of the OTP.",
      verifyButton: "Verify & continue",
      backButton: "Back",
    },
    step3: {
      heading: "We found a matching profile",
      subheading:
        "Opening your existing profile avoids splitting your medical history across multiple IDs.",
      matchTitle: "A similar profile already exists",
      ageUnit: "yrs",
      confirmExisting: "Yes, this is me — continue",
      createNew: "No, create a new profile",
      backButton: "Back",
    },
    step4: {
      heading: "Confirm privacy & consent",
      subheading:
        "One final confirmation before generating your portable HealP ID.",
      consentLabel:
        "I agree to HealP storing my health records and sharing them only when I approve.",
      privacyPolicyLink: "Privacy Policy",
      consentError: "Please confirm the consent checkbox to create your ID.",
      createButton: "Create my HealP ID",
      backButton: "Back",
      privacyModalTitle: "HealP Privacy Summary",
      privacyModalPoints: [
        "Each patient profile writes only to its own isolated private memory space.",
        "Clinical entries and prescription scans require your explicit consent before saving.",
        "You can inspect all remembered records or permanently delete your entire history in one click from your dashboard.",
      ],
      privacyModalClose: "Close",
    },
    success: {
      heading: "Your HealP ID is ready",
      subheading:
        "Save or print this card and show your HealP ID at any hospital or clinic counter.",
      badgeLabel: "PORTABLE HEALTH ID",
      copyButton: "Copy ID",
      copiedFeedback: "Copied",
      footerLine: "Show this at any hospital",
      openDashboard: "Open my dashboard",
      saveIdCard: "Save ID card",
      registerAnother: "Register another patient",
    },
    login: {
      heading: "Log in with your HealP ID",
      subheading:
        "Access your saved allergies, active medicines, and recent labs across hospitals.",
      identifierLabel: "HealP ID or mobile number",
      identifierPlaceholder: "e.g. HP-4829-1736 or 98300 00000",
      identifierHelper:
        "Enter an existing HealP ID (even on another device) or a mobile number saved in this browser.",
      identifierInvalidError:
        "Enter a valid HealP ID (e.g. HP-4829-1736) or a 10-digit mobile number.",
      mobileNotFoundError:
        "No saved profile matched that mobile number in this browser. Enter your HealP ID directly or register a new profile.",
      sendOtpButton: "Continue to OTP",
      lockNote:
        "For your safety, your medical records open only after you approve this OTP.",
      verifyAndOpenButton: "Verify & open dashboard",
      changeIdentifier: "Use a different ID or mobile",
      scanQrButton: "Scan HealP ID QR",
      scannedPrefix: "Scanned",
    },
    demoDrawer: {
      triggerLabel: "Try with demo data",
      badge: "DEMO",
      demoTag: "Demo",
      savedTag: "Saved",
      openAction: "Open →",
      deleteAction: "Delete",
      deleteModalTitle: "Delete saved patient profile",
      deleteModalBody:
        "Permanently delete this patient profile and all their saved medical history?",
      deleteConfirm: "Yes, delete permanently",
      deleteCancel: "Cancel",
      deleting: "Deleting...",
      deletedPrefix: "Deleted patient profile",
    },
  },
  bn: {
    header: {
      home: "হোম",
      demoBadge: "শুধুমাত্র টেস্ট / ডেমো ডেটা",
    },
    modeSwitch: {
      alreadyHaveId: "আগে থেকেই HealP ID আছে?",
      loginAction: "লগ ইন করুন",
      newToHealP: "HealP-এ নতুন?",
      createAction: "নতুন HealP ID তৈরি করুন",
    },
    reassurancePanel: {
      title: "আপনার গোপনীয়তা সবার আগে",
      points: [
        {
          title: "ডিফল্টভাবেই ব্যক্তিগত",
          description:
            "প্রতিটি প্রোফাইল শুধুমাত্র আপনার HealP ID-র সাথে যুক্ত আলাদা স্পেসে থাকে।",
        },
        {
          title: "অ্যাক্সেস আপনার হাতে",
          description:
            "আপনার অনুমোদন ছাড়া কোনো ডাক্তার বা হাসপাতাল রেকর্ড দেখতে পায় না।",
        },
        {
          title: "বাংলা ও English-এ চলে",
          description:
            "যেকোনো সময় ফর্ম, ডাক্তার ব্রিফিং ও সতর্কবার্তার ভাষা পরিবর্তন করুন।",
        },
      ],
    },
    stepper: {
      stepOf: "ধাপ",
      steps: ["মৌলিক তথ্য", "মোবাইল যাচাই", "প্রোফাইল যাচাই", "সম্মতি"],
    },
    step1: {
      heading: "আপনার বহনযোগ্য HealP ID তৈরি করুন",
      subheading:
        "অ্যালার্জি, চলমান ওষুধ ও ল্যাব রিপোর্ট যেকোনো ক্লিনিক বা হাসপাতালে নিরাপদে সাথে রাখুন।",
      fullNameLabel: "পূর্ণ নাম",
      fullNamePlaceholder: "যেমন: অনির্বাণ চট্টোপাধ্যায়",
      fullNameHelper: "আপনার আইডি কার্ড বা প্রেসক্রিপশনে যেমন লেখা আছে",
      fullNameError: "অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন।",
      dobLabel: "জন্ম তারিখ",
      dobHelper: "একই নামের রোগীদের আলাদাভাবে চেনার জন্য ব্যবহৃত হয়",
      dobError: "অনুগ্রহ করে জন্ম তারিখ নির্বাচন করুন।",
      sexLabel: "লিঙ্গ",
      sexOptions: {
        male: "পুরুষ",
        female: "মহিলা",
        other: "অন্যান্য",
      },
      sexError: "অনুগ্রহ করে লিঙ্গ নির্বাচন করুন।",
      languageLabel: "পছন্দের ভাষা",
      optionalToggle: "আরও তথ্য যোগ করুন (ঐচ্ছিক — পরেও যোগ করা যাবে)",
      guardianLabel: "পিতা / স্বামী-স্ত্রী / অভিভাবকের নাম",
      guardianPlaceholder: "ঐচ্ছিক অভিভাবকের নাম",
      localityLabel: "এলাকা বা পিন কোড",
      localityPlaceholder: "যেমন: সল্টলেক বা 700091",
      bloodGroupLabel: "রক্তের গ্রুপ",
      bloodGroupPlaceholder: "রক্তের গ্রুপ বেছে নিন",
      allergiesLabel: "জানা অ্যালার্জি",
      allergiesPlaceholder: "যেমন: Penicillin (Enter বা যোগ করুন চাপুন)",
      allergiesAdd: "যোগ করুন",
      emergencyLabel: "জরুরি যোগাযোগ",
      emergencyPlaceholder: "নাম বা ১০-অঙ্কের মোবাইল নম্বর",
      abhaLabel: "ABHA নম্বর",
      abhaPlaceholder: "ঐচ্ছিক ১৪-অঙ্কের ABHA ID",
      continueButton: "এগিয়ে যান",
      trustNote: "আপনি অনুমোদন করলে তবেই ডাক্তার আপনার রেকর্ড দেখতে পাবেন।",
    },
    step2: {
      heading: "মোবাইল নম্বর যাচাই করুন",
      subheading:
        "আপনার HealP ID সুরক্ষিত রাখতে এবং কার্ড হারিয়ে গেলে পুনরুদ্ধার করতে ব্যবহৃত হয়।",
      mobileLabel: "মোবাইল নম্বর",
      mobilePlaceholder: "98300 00000",
      mobileHelper: "১০-অঙ্কের ভারতীয় মোবাইল নম্বর লিখুন।",
      mobileError: "অনুগ্রহ করে একটি সঠিক ১০-অঙ্কের মোবাইল নম্বর লিখুন।",
      sendOtpButton: "OTP পাঠান",
      resendCountdownPrefix: "পুনরায় OTP পাঠান",
      resendOtpButton: "পুনরায় OTP পাঠান",
      otpLabel: "৬-অঙ্কের OTP লিখুন",
      otpDemoNote: "ডেমো মোড: যেকোনো ৬টি সংখ্যা লিখুন, যেমন 123456",
      otpError: "অনুগ্রহ করে ৬-অঙ্কের সম্পূর্ণ OTP লিখুন।",
      verifyButton: "যাচাই করে এগিয়ে যান",
      backButton: "পিছনে যান",
    },
    step3: {
      heading: "একটি মিল থাকা প্রোফাইল পাওয়া গেছে",
      subheading:
        "আগের প্রোফাইল ব্যবহার করলে আপনার চিকিৎসা ইতিহাস একাধিক ID-তে ভাগ হয়ে যাবে না।",
      matchTitle: "একই ধরনের একটি প্রোফাইল আগে থেকেই আছে",
      ageUnit: "বছর",
      confirmExisting: "হ্যাঁ, এটিই আমি — চালিয়ে যান",
      createNew: "না, নতুন প্রোফাইল তৈরি করুন",
      backButton: "পিছনে যান",
    },
    step4: {
      heading: "গোপনীয়তা ও সম্মতি নিশ্চিত করুন",
      subheading: "আপনার HealP ID তৈরি করার আগে চূড়ান্ত সম্মতি।",
      consentLabel:
        "আমি সম্মতি দিচ্ছি যে HealP আমার স্বাস্থ্য তথ্য সংরক্ষণ করবে এবং শুধুমাত্র আমার অনুমোদনেই তা শেয়ার করবে।",
      privacyPolicyLink: "গোপনীয়তা নীতি",
      consentError: "আপনার ID তৈরি করতে অনুগ্রহ করে সম্মতি বাক্সে টিক দিন।",
      createButton: "আমার HealP ID তৈরি করুন",
      backButton: "পিছনে যান",
      privacyModalTitle: "HealP গোপনীয়তা সারাংশ",
      privacyModalPoints: [
        "প্রতিটি রোগীর প্রোফাইল শুধুমাত্র তার নিজস্ব আলাদা প্রাইভেট মেমোরি স্পেসে সংরক্ষিত থাকে।",
        "রোগীর স্পষ্ট সম্মতি ছাড়া কোনো ভিজিট বা প্রেসক্রিপশন স্ক্যান সংরক্ষিত হয় না।",
        "ড্যাশবোর্ড থেকে আপনি সব তথ্য দেখতে বা এক ক্লিকে সম্পূর্ণ ইতিহাস স্থায়ীভাবে মুছে ফেলতে পারেন।",
      ],
      privacyModalClose: "বন্ধ করুন",
    },
    success: {
      heading: "আপনার HealP ID প্রস্তুত",
      subheading:
        "এই কার্ডটি সেভ বা প্রিন্ট করে রাখুন এবং যেকোনো হাসপাতাল বা ক্লিনিকে দেখান।",
      badgeLabel: "বহনযোগ্য হেলথ ID",
      copyButton: "ID কপি করুন",
      copiedFeedback: "কপি হয়েছে",
      footerLine: "যেকোনো হাসপাতালে এটি দেখান",
      openDashboard: "আমার ড্যাশবোর্ড খুলুন",
      saveIdCard: "ID কার্ড সেভ করুন",
      registerAnother: "আরেকজন রোগী নিবন্ধন করুন",
    },
    login: {
      heading: "আপনার HealP ID দিয়ে লগ ইন করুন",
      subheading:
        "সংরক্ষিত অ্যালার্জি, চলমান ওষুধ ও ল্যাব রিপোর্ট যেকোনো হাসপাতালে দেখুন।",
      identifierLabel: "HealP ID বা মোবাইল নম্বর",
      identifierPlaceholder: "যেমন: HP-4829-1736 বা 98300 00000",
      identifierHelper:
        "যেকোনো ডিভাইস থেকে আপনার HealP ID অথবা এই ব্রাউজারে সেভ করা মোবাইল নম্বর লিখুন।",
      identifierInvalidError:
        "একটি সঠিক HealP ID (যেমন HP-4829-1736) অথবা ১০-অঙ্কের মোবাইল নম্বর লিখুন।",
      mobileNotFoundError:
        "এই ব্রাউজারে ওই মোবাইল নম্বরের কোনো প্রোফাইল পাওয়া যায়নি। সরাসরি HealP ID লিখুন বা নতুন নিবন্ধন করুন।",
      sendOtpButton: "OTP ধাপে যান",
      lockNote:
        "আপনার নিরাপত্তার জন্য, এই OTP অনুমোদন করার পরই আপনার মেডিকেল রেকর্ড খুলবে।",
      verifyAndOpenButton: "যাচাই করে ড্যাশবোর্ড খুলুন",
      changeIdentifier: "অন্য ID বা মোবাইল নম্বর ব্যবহার করুন",
      scanQrButton: "HealP ID QR স্ক্যান করুন",
      scannedPrefix: "স্ক্যান সম্পন্ন",
    },
    demoDrawer: {
      triggerLabel: "ডেমো ডেটা দিয়ে দেখুন",
      badge: "ডেমো",
      demoTag: "ডেমো",
      savedTag: "সংরক্ষিত",
      openAction: "খুলুন →",
      deleteAction: "মুছে ফেলুন",
      deleteModalTitle: "সংরক্ষিত রোগীর প্রোফাইল মুছুন",
      deleteModalBody:
        "এই রোগীর প্রোফাইল এবং তার সম্পূর্ণ সংরক্ষিত চিকিৎসা ইতিহাস কি স্থায়ীভাবে মুছে ফেলবেন?",
      deleteConfirm: "হ্যাঁ, স্থায়ীভাবে মুছুন",
      deleteCancel: "বাতিল করুন",
      deleting: "মুছে ফেলা হচ্ছে...",
      deletedPrefix: "রোগীর প্রোফাইল মুছে ফেলা হয়েছে",
    },
  },
};
