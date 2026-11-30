/**
 * ==========================================================================
 * Nivaran AI — Centralized State & District Configuration
 * State: Madhya Pradesh | Country: India
 *
 * Easily add, rename, or update districts and Hindi translations here.
 * Note: Used strictly for simulated hackathon DEMO DATA. Not connected
 *       to CM Helpline 181 or any official government database.
 * ==========================================================================
 */

window.NIVARAN_MP_CONFIG = {
  state: {
    name: "Madhya Pradesh",
    nameHi: "मध्य प्रदेश",
    code: "MP",
    country: "India",
    countryHi: "भारत",
    totalDistricts: 55
  },

  // All 55 Districts of Madhya Pradesh (English + Hindi)
  districts: [
    { id: 1, name: "Agar Malwa", nameHi: "आगर मालवा", division: "Ujjain" },
    { id: 2, name: "Alirajpur", nameHi: "अलीराजपुर", division: "Indore" },
    { id: 3, name: "Anuppur", nameHi: "अनूपपुर", division: "Shahdol" },
    { id: 4, name: "Ashoknagar", nameHi: "अशोकनगर", division: "Gwalior" },
    { id: 5, name: "Balaghat", nameHi: "बालाघाट", division: "Jabalpur" },
    { id: 6, name: "Barwani", nameHi: "बड़वानी", division: "Indore" },
    { id: 7, name: "Betul", nameHi: "बैतूल", division: "Narmadapuram" },
    { id: 8, name: "Bhind", nameHi: "भिंड", division: "Chambal" },
    { id: 9, name: "Bhopal", nameHi: "भोपाल", division: "Bhopal" },
    { id: 10, name: "Burhanpur", nameHi: "बुरहानपुर", division: "Indore" },
    { id: 11, name: "Chhatarpur", nameHi: "छतरपुर", division: "Sagar" },
    { id: 12, name: "Chhindwara", nameHi: "छिंदवाड़ा", division: "Jabalpur" },
    { id: 13, name: "Damoh", nameHi: "दमोह", division: "Sagar" },
    { id: 14, name: "Datia", nameHi: "दतिया", division: "Gwalior" },
    { id: 15, name: "Dewas", nameHi: "देवास", division: "Ujjain" },
    { id: 16, name: "Dhar", nameHi: "धार", division: "Indore" },
    { id: 17, name: "Dindori", nameHi: "डिंडोरी", division: "Jabalpur" },
    { id: 18, name: "Guna", nameHi: "गुना", division: "Gwalior" },
    { id: 19, name: "Gwalior", nameHi: "ग्वालियर", division: "Gwalior" },
    { id: 20, name: "Harda", nameHi: "हरदा", division: "Narmadapuram" },
    { id: 21, name: "Indore", nameHi: "इंदौर", division: "Indore" },
    { id: 22, name: "Jabalpur", nameHi: "जबलपुर", division: "Jabalpur" },
    { id: 23, name: "Jhabua", nameHi: "झाबुआ", division: "Indore" },
    { id: 24, name: "Katni", nameHi: "कटनी", division: "Jabalpur" },
    { id: 25, name: "Khandwa", nameHi: "खंडवा", division: "Indore" },
    { id: 26, name: "Khargone", nameHi: "खरगोन", division: "Indore" },
    { id: 27, name: "Maihar", nameHi: "मैहर", division: "Rewa" },
    { id: 28, name: "Mandla", nameHi: "मंडला", division: "Jabalpur" },
    { id: 29, name: "Mandsaur", nameHi: "मंदसौर", division: "Ujjain" },
    { id: 30, name: "Mauganj", nameHi: "मऊगंज", division: "Rewa" },
    { id: 31, name: "Morena", nameHi: "मुरैना", division: "Chambal" },
    { id: 32, name: "Narmadapuram", nameHi: "नर्मदापुरम", division: "Narmadapuram" },
    { id: 33, name: "Narsinghpur", nameHi: "नरसिंहपुर", division: "Jabalpur" },
    { id: 34, name: "Neemuch", nameHi: "नीमच", division: "Ujjain" },
    { id: 35, name: "Niwari", nameHi: "निवाड़ी", division: "Sagar" },
    { id: 36, name: "Pandhurna", nameHi: "पांढुर्णा", division: "Jabalpur" },
    { id: 37, name: "Panna", nameHi: "पन्ना", division: "Sagar" },
    { id: 38, name: "Raisen", nameHi: "रायसेन", division: "Bhopal" },
    { id: 39, name: "Rajgarh", nameHi: "राजगढ़", division: "Bhopal" },
    { id: 40, name: "Ratlam", nameHi: "रतलाम", division: "Ujjain" },
    { id: 41, name: "Rewa", nameHi: "रीवा", division: "Rewa" },
    { id: 42, name: "Sagar", nameHi: "सागर", division: "Sagar" },
    { id: 43, name: "Satna", nameHi: "सतना", division: "Rewa" },
    { id: 44, name: "Sehore", nameHi: "सीहोर", division: "Bhopal" },
    { id: 45, name: "Seoni", nameHi: "सिवनी", division: "Jabalpur" },
    { id: 46, name: "Shahdol", nameHi: "शहडोल", division: "Shahdol" },
    { id: 47, name: "Shajapur", nameHi: "शाजापुर", division: "Ujjain" },
    { id: 48, name: "Sheopur", nameHi: "श्योपुर", division: "Chambal" },
    { id: 49, name: "Shivpuri", nameHi: "शिवपुरी", division: "Gwalior" },
    { id: 50, name: "Sidhi", nameHi: "सीधी", division: "Rewa" },
    { id: 51, name: "Singrauli", nameHi: "सिंगरौली", division: "Rewa" },
    { id: 52, name: "Tikamgarh", nameHi: "टीकमगढ़", division: "Sagar" },
    { id: 53, name: "Ujjain", nameHi: "उज्जैन", division: "Ujjain" },
    { id: 54, name: "Umaria", nameHi: "उमरिया", division: "Shahdol" },
    { id: 55, name: "Vidisha", nameHi: "विदिशा", division: "Bhopal" }
  ],

  departments: [
    { name: "Water Supply", nameHi: "जल प्रदाय" },
    { name: "Roads & Transport", nameHi: "सड़क एवं परिवहन" },
    { name: "Electricity & Grid", nameHi: "विद्युत एवं ग्रिड" },
    { name: "Sanitation & Waste", nameHi: "स्वच्छता एवं कचरा प्रबंधन" },
    { name: "Healthcare Services", nameHi: "स्वास्थ्य सेवाएँ" },
    { name: "Public Works", nameHi: "लोक निर्माण" },
    { name: "Revenue & Land Records", nameHi: "राजस्व एवं भू-अभिलेख" }
  ],

  departmentCategories: {
    "Water Supply": ["Pipeline & Supply", "Water Quality", "Leakage Control", "Handpump & Borewell"],
    "Roads & Transport": ["Road Surface Damage", "Signal Maintenance", "Road Safety", "Rural Connectivity"],
    "Electricity & Grid": ["Feeder Load", "Grid Reliability", "Public Lighting", "Transformer Fault"],
    "Sanitation & Waste": ["Solid Waste Pickup", "Sewer Maintenance", "Drain Cleaning", "Waste Compliance"],
    "Healthcare Services": ["Pharmacy Inventory", "Emergency Response", "Clinic Operations", "Diagnostic Services"],
    "Public Works": ["Drainage Safety", "Civic Infrastructure", "Pedestrian Paths", "School & Building Repair"],
    "Revenue & Land Records": ["Land Mutation Delay", "Khasra Correction", "Certificate Issuance", "Boundary Demarcation"]
  }
};
