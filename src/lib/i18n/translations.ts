export type Language = "en" | "hi" | "pa";

export interface Translations {
  appName: string;
  heroBadge: string;
  heroTitle: string;
  heroHighlight: string;
  heroSubtitle: string;
  ctaGetStarted: string;
  ctaLogin: string;
  ctaExploreRoles: string;
  statCitizens: string;
  statHospitals: string;
  statDoctors: string;
  statRecords: string;
  howItWorksTitle: string;
  step1Title: string;
  step1Desc: string;
  step2Title: string;
  step2Desc: string;
  step3Title: string;
  step3Desc: string;
  step4Title: string;
  step4Desc: string;
  faqTitle: string;
  rightsTitle: string;
  footerRights: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: "ABHA Connect",
    heroBadge: "National Health Authority Simulated ABDM Gateway",
    heroTitle: "One Nation.",
    heroHighlight: "One Health Record.",
    heroSubtitle: "A unified, consent-mediated digital healthcare network empowering 1.4 billion citizens to own, securely share, and seamlessly access medical records across all empaneled hospitals, clinics, diagnostic labs, and pharmacies.",
    ctaGetStarted: "Create ABHA Digital ID",
    ctaLogin: "Access Role Portals",
    ctaExploreRoles: "Explore 5 Evaluator Roles",
    statCitizens: "Simulated ABHA Citizens",
    statHospitals: "Empaneled Facilities",
    statDoctors: "Verified HPR Doctors",
    statRecords: "Encrypted FHIR Records",
    howItWorksTitle: "How the ABDM Consent Ecosystem Works",
    step1Title: "1. Authenticate with ABHA",
    step1Desc: "Citizens authenticate using their 14-digit ABHA number or address with OTP verification.",
    step2Title: "2. Cross-Facility Record Linking",
    step2Desc: "Discover and link care contexts from participating hospitals, labs, and pharmacies.",
    step3Title: "3. Granular Patient Consent",
    step3Desc: "Approve, deny, or partially grant electronic consent requests with strict expiry limits.",
    step4Title: "4. Interoperable Care Delivery",
    step4Desc: "Treating physicians inspect decrypted FHIR R4 clinical records and issue e-prescriptions.",
    faqTitle: "Frequently Asked Questions",
    rightsTitle: "DPDP Act 2023 & Patient Rights Guaranteed",
    footerRights: "Simulated Ayushman Bharat Digital Mission (ABDM) sandbox environment. Zero real patient PII stored.",
  },
  hi: {
    appName: "आभा कनेक्ट",
    heroBadge: "राष्ट्रीय स्वास्थ्य प्राधिकरण अनुरूप आभा गेटवे",
    heroTitle: "एक राष्ट्र।",
    heroHighlight: "एक स्वास्थ्य रिकॉर्ड।",
    heroSubtitle: "एक एकीकृत, सहमति-संचालित डिजिटल स्वास्थ्य सेवा नेटवर्क जो नागरिकों को सभी संबद्ध अस्पतालों, क्लीनिकों, प्रयोगशालाओं और फार्मेसियों में मेडिकल रिकॉर्ड सुरक्षित रूप से साझा करने में सक्षम बनाता है।",
    ctaGetStarted: "आभा डिजिटल आईडी बनाएं",
    ctaLogin: "पोर्टल लॉगिन करें",
    ctaExploreRoles: "5 उपयोगकर्ता भूमिकाएँ देखें",
    statCitizens: "पंजीकृत आभा नागरिक",
    statHospitals: "संबद्ध स्वास्थ्य संस्थान",
    statDoctors: "सत्यापित चिकित्सक",
    statRecords: "एन्क्रिप्टेड FHIR रिकॉर्ड",
    howItWorksTitle: "आभा सहमति पारिस्थितिकी तंत्र कैसे कार्य करता है",
    step1Title: "१. आभा के साथ प्रमाणीकरण",
    step1Desc: "नागरिक अपने 14-अंकीय आभा नंबर या पते और ओटीपी के माध्यम से प्रमाणित होते हैं।",
    step2Title: "२. क्रॉस-संस्था रिकॉर्ड लिंकिंग",
    step2Desc: "विभिन्न अस्पतालों, लैब्स और फार्मेसियों से अपने उपचार संदर्भ खोजें और लिंक करें।",
    step3Title: "३. सूक्ष्म रोगी सहमति नियंत्रण",
    step3Desc: "सख्त समाप्ति तिथि के साथ इलेक्ट्रॉनिक सहमति अनुरोधों को स्वीकार या अस्वीकार करें।",
    step4Title: "४. निर्बाध स्वास्थ्य सेवा वितरण",
    step4Desc: "चिकित्सक सहमति के तहत डीक्रिप्टेड FHIR रिकॉर्ड देखते हैं और ई-प्रिस्क्रिप्शन जारी करते हैं।",
    faqTitle: "अक्सर पूछे जाने वाले प्रश्न",
    rightsTitle: "डीपीडीपी अधिनियम २०२३ और नागरिक अधिकार",
    footerRights: "सिम्युलेटेड आयुष्मान भारत डिजिटल मिशन (ABDM) पर्यावरण। कोई वास्तविक व्यक्तिगत डेटा संग्रहीत नहीं है।",
  },
  pa: {
    appName: "ਆਭਾ ਕਨੈਕਟ",
    heroBadge: "ਰਾਸ਼ਟਰੀ ਸਿਹਤ ਅਥਾਰਟੀ ਸਿਮੂਲੇਟਡ ਆਭਾ ਗੇਟਵੇ",
    heroTitle: "ਇੱਕ ਦੇਸ਼।",
    heroHighlight: "ਇੱਕ ਸਿਹਤ ਰਿਕਾਰਡ।",
    heroSubtitle: "ਇੱਕ ਏਕੀਕ੍ਰਿਤ, ਮਰੀਜ਼ ਦੀ ਸਹਿਮਤੀ 'ਤੇ ਆਧਾਰਿਤ ਡਿਜੀਟਲ ਸਿਹਤ ਨੈੱਟਵਰਕ ਜੋ ਨਾਗਰਿਕਾਂ ਨੂੰ ਸਾਰੇ ਹਸਪਤਾਲਾਂ, ਕਲੀਨਿਕਾਂ ਅਤੇ ਲੈਬਾਂ ਵਿੱਚ ਆਪਣੇ ਮੈਡੀਕਲ ਰਿਕਾਰਡ ਸੁਰੱਖਿਅਤ ਢੰਗ ਨਾਲ ਸਾਂਝੇ ਕਰਨ ਦੇ ਸਮਰੱਥ ਬਣਾਉਂਦਾ ਹੈ।",
    ctaGetStarted: "ਆਭਾ ਡਿਜੀਟਲ ਆਈਡੀ ਬਣਾਓ",
    ctaLogin: "ਪੋਰਟਲ ਵਿੱਚ ਲੌਗਇਨ ਕਰੋ",
    ctaExploreRoles: "5 ਮੁੱਖ ਭੂਮਿਕਾਵਾਂ ਵੇਖੋ",
    statCitizens: "ਰਜਿਸਟਰਡ ਆਭਾ ਨਾਗਰਿਕ",
    statHospitals: "ਸੰਬੰਧਿਤ ਹਸਪਤਾਲ",
    statDoctors: "ਪ੍ਰਮਾਣਿਤ ਡਾਕਟਰ",
    statRecords: "ਸੁਰੱਖਿਅਤ FHIR ਰਿਕਾਰਡ",
    howItWorksTitle: "ਆਭਾ ਸਹਿਮਤੀ ਸਿਸਟਮ ਕਿਵੇਂ ਕੰਮ ਕਰਦਾ ਹੈ",
    step1Title: "੧. ਆਭਾ ਨਾਲ ਲੌਗਇਨ ਕਰੋ",
    step1Desc: "ਨਾਗਰਿਕ ਆਪਣੇ 14-ਅੰਕੀ ਆਭਾ ਨੰਬਰ ਜਾਂ ਪਤੇ ਅਤੇ ਓਟੀਪੀ ਨਾਲ ਪ੍ਰਮਾਣਿਤ ਹੁੰਦੇ ਹਨ।",
    step2Title: "੨. ਹਸਪਤਾਲ ਰਿਕਾਰਡ ਲਿੰਕਿੰਗ",
    step2Desc: "ਵੱਖ-ਵੱਖ ਹਸਪਤਾਲਾਂ ਅਤੇ ਟੈਸਟ ਲੈਬਾਂ ਤੋਂ ਆਪਣੇ ਇਲਾਜ ਰਿਕਾਰਡ ਆਸਾਨੀ ਨਾਲ ਲਿੰਕ ਕਰੋ।",
    step3Title: "੩. ਮਰੀਜ਼ ਦੀ ਸਹਿਮਤੀ 'ਤੇ ਪੂਰਾ ਕੰਟਰੋਲ",
    step3Desc: "ਸਖ਼ਤ ਮਿਆਦ ਸੀਮਾ ਦੇ ਨਾਲ ਡਿਜੀਟਲ ਸਹਿਮਤੀ ਬੇਨਤੀਆਂ ਨੂੰ ਮਨਜ਼ੂਰ ਜਾਂ ਅਸਵੀਕਾਰ ਕਰੋ।",
    step4Title: "੪. ਉੱਚ ਪੱਧਰੀ ਸਿਹਤ ਸੰਭਾਲ",
    step4Desc: "ਸਹਿਮਤੀ ਮਿਲਣ 'ਤੇ ਡਾਕਟਰ ਪੁਰਾਣੇ ਰਿਕਾਰਡ ਵੇਖ ਸਕਦੇ ਹਨ ਅਤੇ ਨਵੀਂ ਈ-ਪਰਚੀ ਲਿਖ ਸਕਦੇ ਹਨ।",
    faqTitle: "ਅਕਸਰ ਪੁੱਛੇ ਜਾਂਦੇ ਸਵਾਲ",
    rightsTitle: "ਡੀਪੀਡੀਪੀ ਐਕਟ ੨੦੨੩ ਅਤੇ ਮਰੀਜ਼ ਦੇ ਅਧਿਕਾਰ",
    footerRights: "ਸਿਮੂਲੇਟਡ ਆਯੁਸ਼ਮਾਨ ਭਾਰਤ ਡਿਜੀਟਲ ਮਿਸ਼ਨ ਸੈਂਡਬੌਕਸ ਵਾਤਾਵਰਣ। ਕੋਈ ਅਸਲ ਨਿੱਜੀ ਡਾਟਾ ਸਟੋਰ ਨਹੀਂ ਕੀਤਾ ਜਾਂਦਾ।",
  },
};
