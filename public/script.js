/**
 * ==========================================================================
 * Nivaran AI — Madhya Pradesh District-Wise Analytics Controller
 * State: Madhya Pradesh (55 Districts) | Country: India
 * Tagline: "From Complaints to Solutions with AI"
 *
 * Pure Vanilla JavaScript (zero frameworks).
 * Note: All sample complaints, metrics, and AI insights are fictional
 *       DEMO DATA stored locally in browser localStorage.
 *       Not connected to CM Helpline 181 or any official government database.
 * ==========================================================================
 */

(function () {
  "use strict";

  const CONFIG = window.NIVARAN_MP_CONFIG;
  if (!CONFIG || !Array.isArray(CONFIG.districts)) {
    throw new Error("mp-config.js must be loaded before script.js");
  }

  const STORAGE_KEY = "nivaran_ai_mp_demo_complaints_v4";
  const ACTIONS_STORAGE_KEY = "nivaran_ai_mp_preventive_actions_v1";
  let apiBaseUrl =
    window.location.protocol === "file:" ? "http://127.0.0.1:8000/api" : "/api";
  const MP_STATE = CONFIG.state;
  const MP_DISTRICTS = CONFIG.districts;
  const MP_DEPARTMENTS = CONFIG.departments.map((d) => d.name);
  const DEPARTMENT_CATEGORIES = CONFIG.departmentCategories;

  const DISTRICT_MAP = new Map(MP_DISTRICTS.map((d) => [d.name, d]));

  /* ------------------------------------------------------------------------
     1. Fictional DEMO DATA across Madhya Pradesh Districts (EN + HI)
     ------------------------------------------------------------------------ */
  const INITIAL_MP_COMPLAINTS = [
    {
      id: "NIV-MP-2601",
      state: "Madhya Pradesh",
      district: "Bhopal",
      department: "Water Supply",
      category: "Pipeline & Supply",
      title: "Recurring low water pressure in Kolar Road Ward 82",
      description:
        "DEMO DATA: Households across Sector C report low morning supply pressure for 3 consecutive weeks.",
      language: "English",
      status: "Escalated",
      priority: "High",
      isRepeat: true,
      repeatCount: 14,
      filedDate: "2026-11-30",
      citizenAlias: "Resident Welfare K-82 (Demo)"
    },
    {
      id: "NIV-MP-2602",
      state: "Madhya Pradesh",
      district: "Bhopal",
      department: "Water Supply",
      category: "Pipeline & Supply",
      title: "कोलार रोड सेक्टर बी में सुबह पेयजल दबाव अत्यंत कम",
      description:
        "DEMO DATA: पिछले दो सप्ताह से मुख्य वितरण लाइन में लीकेज के कारण पर्याप्त पानी नहीं मिल रहा है।",
      language: "Hindi",
      status: "Pending",
      priority: "High",
      isRepeat: true,
      repeatCount: 9,
      filedDate: "2026-11-29",
      citizenAlias: "अमित वर्मा (Demo)"
    },
    {
      id: "NIV-MP-2603",
      state: "Madhya Pradesh",
      district: "Bhopal",
      department: "Roads & Transport",
      category: "Road Surface Damage",
      title: "Recurring pothole erosion near Habibganj Underpass approach",
      description:
        "DEMO DATA: Cold-mix patch eroded again due to heavy bus traffic and stagnant drainage.",
      language: "English",
      status: "In Progress",
      priority: "High",
      isRepeat: true,
      repeatCount: 7,
      filedDate: "2026-11-28",
      citizenAlias: "Commuter Forum BPL (Demo)"
    },
    {
      id: "NIV-MP-2604",
      state: "Madhya Pradesh",
      district: "Bhopal",
      department: "Sanitation & Waste",
      category: "Solid Waste Pickup",
      title: "Missed morning garbage collection van near New Market",
      description:
        "DEMO DATA: Secondary bin point overflow reported twice this week during peak market hours.",
      language: "English",
      status: "Resolved",
      priority: "Medium",
      isRepeat: false,
      repeatCount: 1,
      filedDate: "2026-11-26",
      citizenAlias: "Market Assoc. (Demo)"
    },
    {
      id: "NIV-MP-2605",
      state: "Madhya Pradesh",
      district: "Indore",
      department: "Roads & Transport",
      category: "Signal Maintenance",
      title: "Repeated traffic signal sync fault at Vijay Nagar Square",
      description:
        "DEMO DATA: Peak-hour signal timer drift causing recurring evening congestion across Ring Road.",
      language: "English",
      status: "Pending",
      priority: "High",
      isRepeat: true,
      repeatCount: 12,
      filedDate: "2026-11-30",
      citizenAlias: "Indore Transit Watch (Demo)"
    },
    {
      id: "NIV-MP-2606",
      state: "Madhya Pradesh",
      district: "Indore",
      department: "Sanitation & Waste",
      category: "Sewer Maintenance",
      title: "भंवरकुआं क्षेत्र में सीवर चैंबर बार-बार ओवरफ्लो होने की समस्या",
      description:
        "DEMO DATA: मुख्य जंक्शन पर गाद जमा होने से सप्ताह में तीसरी बार सीवर लाइन जाम हुई।",
      language: "Hindi",
      status: "Escalated",
      priority: "High",
      isRepeat: true,
      repeatCount: 10,
      filedDate: "2026-11-29",
      citizenAlias: "प्रिया जोशी (Demo)"
    },
    {
      id: "NIV-MP-2607",
      state: "Madhya Pradesh",
      district: "Indore",
      department: "Water Supply",
      category: "Leakage Control",
      title: "Treated water valve leakage near Palasia Junction",
      description:
        "DEMO DATA: Underground sluice gasket replaced; pressure restored to normal.",
      language: "English",
      status: "Resolved",
      priority: "Medium",
      isRepeat: false,
      repeatCount: 1,
      filedDate: "2026-11-25",
      citizenAlias: "Citizen #IND-42 (Demo)"
    },
    {
      id: "NIV-MP-2608",
      state: "Madhya Pradesh",
      district: "Jabalpur",
      department: "Electricity & Grid",
      category: "Feeder Load",
      title: "Evening voltage fluctuation in Garha Feeder Zone 3",
      description:
        "DEMO DATA: Transformer load imbalance between 19:00-22:00 triggering repeated feeder tripping.",
      language: "English",
      status: "Pending",
      priority: "High",
      isRepeat: true,
      repeatCount: 11,
      filedDate: "2026-11-29",
      citizenAlias: "Garha Colony (Demo)"
    },
    {
      id: "NIV-MP-2609",
      state: "Madhya Pradesh",
      district: "Jabalpur",
      department: "Public Works",
      category: "Drainage Safety",
      title: "सदर बाजार नाले के टूटे स्लैब की मरम्मत में देरी",
      description:
        "DEMO DATA: पैदल मार्ग के पास खुला नाला होने से नागरिकों को आवागमन में कठिनाई।",
      language: "Hindi",
      status: "In Progress",
      priority: "Medium",
      isRepeat: true,
      repeatCount: 5,
      filedDate: "2026-11-27",
      citizenAlias: "राजेश तिवारी (Demo)"
    },
    {
      id: "NIV-MP-2610",
      state: "Madhya Pradesh",
      district: "Gwalior",
      department: "Water Supply",
      category: "Water Quality",
      title: "Turbidity spike reported in Morar overhead tank distribution",
      description:
        "DEMO DATA: Repeat water clarity complaints logged across three adjoining wards after maintenance.",
      language: "English",
      status: "Escalated",
      priority: "High",
      isRepeat: true,
      repeatCount: 9,
      filedDate: "2026-11-29",
      citizenAlias: "Morar Civic Group (Demo)"
    },
    {
      id: "NIV-MP-2611",
      state: "Madhya Pradesh",
      district: "Gwalior",
      department: "Roads & Transport",
      category: "Road Safety",
      title: "Faded pedestrian markings near Lashkar Hospital Gate",
      description:
        "DEMO DATA: Thermoplastic strips repainted and reflective studs installed.",
      language: "English",
      status: "Resolved",
      priority: "Medium",
      isRepeat: false,
      repeatCount: 1,
      filedDate: "2026-11-24",
      citizenAlias: "Citizen #GWL-19 (Demo)"
    },
    {
      id: "NIV-MP-2612",
      state: "Madhya Pradesh",
      district: "Ujjain",
      department: "Sanitation & Waste",
      category: "Solid Waste Pickup",
      title: "फ्रीगंज मार्केट क्षेत्र में रात्रिकालीन कचरा उठाव अनियमित",
      description:
        "DEMO DATA: त्योहार और सप्ताहांत भीड़ के बाद सुबह कचरा डिब्बे ओवरफ्लो हो रहे हैं।",
      language: "Hindi",
      status: "Pending",
      priority: "High",
      isRepeat: true,
      repeatCount: 8,
      filedDate: "2026-11-28",
      citizenAlias: "महेश पाटीदार (Demo)"
    },
    {
      id: "NIV-MP-2613",
      state: "Madhya Pradesh",
      district: "Ujjain",
      department: "Healthcare Services",
      category: "Clinic Operations",
      title: "Morning OPD token queue delay at Sub-District Dispensary",
      description:
        "DEMO DATA: Extra registration counter opened; average wait time reduced.",
      language: "English",
      status: "Resolved",
      priority: "Medium",
      isRepeat: false,
      repeatCount: 1,
      filedDate: "2026-11-23",
      citizenAlias: "Citizen #UJN-08 (Demo)"
    },
    {
      id: "NIV-MP-2614",
      state: "Madhya Pradesh",
      district: "Rewa",
      department: "Electricity & Grid",
      category: "Transformer Fault",
      title: "Frequent 11kV rural feeder tripping in Sirmour Road belt",
      description:
        "DEMO DATA: Insulator breakdown and overload causing recurring evening outages.",
      language: "English",
      status: "Pending",
      priority: "High",
      isRepeat: true,
      repeatCount: 10,
      filedDate: "2026-11-28",
      citizenAlias: "Rewa Farmers Forum (Demo)"
    },
    {
      id: "NIV-MP-2615",
      state: "Madhya Pradesh",
      district: "Rewa",
      department: "Revenue & Land Records",
      category: "Khasra Correction",
      title: "खसरा अभिलेख त्रुटि सुधार आवेदन दो माह से लंबित",
      description:
        "DEMO DATA: तहसील पोर्टल पर डिजिटल हस्ताक्षर सत्यापन अटकने से बार-बार आवेदन।",
      language: "Hindi",
      status: "In Progress",
      priority: "Medium",
      isRepeat: true,
      repeatCount: 6,
      filedDate: "2026-11-26",
      citizenAlias: "संदीप पटेल (Demo)"
    },
    {
      id: "NIV-MP-2616",
      state: "Madhya Pradesh",
      district: "Sagar",
      department: "Water Supply",
      category: "Handpump & Borewell",
      title: "Recurring handpump cylinder failure in Makronia Ward 6",
      description:
        "DEMO DATA: Four repeated repair requests logged in 30 days due to worn riser pipes.",
      language: "English",
      status: "Pending",
      priority: "High",
      isRepeat: true,
      repeatCount: 7,
      filedDate: "2026-11-27",
      citizenAlias: "Makronia Block (Demo)"
    },
    {
      id: "NIV-MP-2617",
      state: "Madhya Pradesh",
      district: "Satna",
      department: "Roads & Transport",
      category: "Road Surface Damage",
      title: "सतना-मैहर बाईपास जंक्शन पर बार-बार सड़क धंसने की शिकायत",
      description:
        "DEMO DATA: भारी मालवाहक वाहनों और जल निकासी न होने से सड़क पर गड्ढे।",
      language: "Hindi",
      status: "Escalated",
      priority: "High",
      isRepeat: true,
      repeatCount: 8,
      filedDate: "2026-11-29",
      citizenAlias: "ट्रांसपोर्ट यूनियन (Demo)"
    },
    {
      id: "NIV-MP-2618",
      state: "Madhya Pradesh",
      district: "Singrauli",
      department: "Healthcare Services",
      category: "Pharmacy Inventory",
      title: "Repeated respiratory medicine stockout at Block Health Unit",
      description:
        "DEMO DATA: High industrial dust zone requires buffer inventory replenishment.",
      language: "English",
      status: "Pending",
      priority: "High",
      isRepeat: true,
      repeatCount: 6,
      filedDate: "2026-11-28",
      citizenAlias: "Waidhan Citizens (Demo)"
    },
    {
      id: "NIV-MP-2619",
      state: "Madhya Pradesh",
      district: "Morena",
      department: "Electricity & Grid",
      category: "Grid Reliability",
      title: "मुरैना औद्योगिक क्षेत्र में अनियमित बिजली कटौती",
      description:
        "DEMO DATA: दोपहर के समय वोल्टेज ड्रॉप से लघु इकाइयों का कार्य प्रभावित।",
      language: "Hindi",
      status: "In Progress",
      priority: "High",
      isRepeat: true,
      repeatCount: 7,
      filedDate: "2026-11-27",
      citizenAlias: "लघु उद्योग मंच (Demo)"
    },
    {
      id: "NIV-MP-2620",
      state: "Madhya Pradesh",
      district: "Dewas",
      department: "Sanitation & Waste",
      category: "Drain Cleaning",
      title: "Silted stormwater channel behind AB Road Industrial Belt",
      description:
        "DEMO DATA: Desilting team deployed and blockage cleared.",
      language: "English",
      status: "Resolved",
      priority: "Medium",
      isRepeat: false,
      repeatCount: 1,
      filedDate: "2026-11-22",
      citizenAlias: "Citizen #DWS-14 (Demo)"
    },
    {
      id: "NIV-MP-2621",
      state: "Madhya Pradesh",
      district: "Chhindwara",
      department: "Public Works",
      category: "School & Building Repair",
      title: "प्राथमिक विद्यालय भवन की छत रिसाव मरम्मत लंबित",
      description:
        "DEMO DATA: दो कक्षाओं में सीलन की समस्या हेतु प्राक्कलन स्वीकृत होना शेष।",
      language: "Hindi",
      status: "Pending",
      priority: "Medium",
      isRepeat: true,
      repeatCount: 4,
      filedDate: "2026-11-26",
      citizenAlias: "पालक शिक्षक संघ (Demo)"
    },
    {
      id: "NIV-MP-2622",
      state: "Madhya Pradesh",
      district: "Ratlam",
      department: "Water Supply",
      category: "Pipeline & Supply",
      title: "Alternating supply schedule disruption in Station Road Zone",
      description:
        "DEMO DATA: Booster pump starter replaced; normal supply cycle resumed.",
      language: "English",
      status: "Resolved",
      priority: "Medium",
      isRepeat: true,
      repeatCount: 4,
      filedDate: "2026-11-21",
      citizenAlias: "Citizen #RTM-07 (Demo)"
    },
    {
      id: "NIV-MP-2623",
      state: "Madhya Pradesh",
      district: "Vidisha",
      department: "Revenue & Land Records",
      category: "Land Mutation Delay",
      title: "नामांतरण प्रकरण निपटान में 45 दिनों से अधिक विलंब",
      description:
        "DEMO DATA: ग्रामीण सर्कल में ऑनलाइन नोटिस तामील न होने से बार-बार सुनवाई स्थगित।",
      language: "Hindi",
      status: "Pending",
      priority: "Medium",
      isRepeat: true,
      repeatCount: 5,
      filedDate: "2026-11-25",
      citizenAlias: "किसान सहायता समूह (Demo)"
    },
    {
      id: "NIV-MP-2624",
      state: "Madhya Pradesh",
      district: "Sehore",
      department: "Roads & Transport",
      category: "Rural Connectivity",
      title: "Culvert shoulder erosion on Gram Panchayat Link Road",
      description:
        "DEMO DATA: Stone pitching repaired and warning bollards placed.",
      language: "English",
      status: "Resolved",
      priority: "Low",
      isRepeat: false,
      repeatCount: 1,
      filedDate: "2026-11-20",
      citizenAlias: "Gram Sabha (Demo)"
    },
    {
      id: "NIV-MP-2625",
      state: "Madhya Pradesh",
      district: "Khandwa",
      department: "Electricity & Grid",
      category: "Public Lighting",
      title: "LED streetlight pole cluster dark along Bus Stand stretch",
      description:
        "DEMO DATA: Timer switch replaced; all 18 fixtures restored.",
      language: "English",
      status: "Resolved",
      priority: "Low",
      isRepeat: false,
      repeatCount: 1,
      filedDate: "2026-11-19",
      citizenAlias: "Citizen #KNW-22 (Demo)"
    },
    {
      id: "NIV-MP-2626",
      state: "Madhya Pradesh",
      district: "Narmadapuram",
      department: "Sanitation & Waste",
      category: "Waste Compliance",
      title: "नर्मदा घाट मार्ग पर कचरा डंपिंग की पुनरावृत्ति",
      description:
        "DEMO DATA: सप्ताहांत में अतिरिक्त डस्टबिन और निगरानी न होने से गंदगी फैलती है।",
      language: "Hindi",
      status: "Pending",
      priority: "High",
      isRepeat: true,
      repeatCount: 6,
      filedDate: "2026-11-27",
      citizenAlias: "नर्मदा स्वच्छता दल (Demo)"
    },
    {
      id: "NIV-MP-2627",
      state: "Madhya Pradesh",
      district: "Katni",
      department: "Roads & Transport",
      category: "Road Surface Damage",
      title: "Heavy truck rutting near Mudwara Railway Overbridge",
      description:
        "DEMO DATA: Surface leveling scheduled with reinforcement aggregate.",
      language: "English",
      status: "In Progress",
      priority: "High",
      isRepeat: true,
      repeatCount: 5,
      filedDate: "2026-11-26",
      citizenAlias: "Citizen #KTE-33 (Demo)"
    },
    {
      id: "NIV-MP-2628",
      state: "Madhya Pradesh",
      district: "Shahdol",
      department: "Healthcare Services",
      category: "Emergency Response",
      title: "जननी एक्सप्रेस एंबुलेंस रिस्पॉन्स समय में देरी",
      description:
        "DEMO DATA: दूरस्थ विकासखंड में नेटवर्क समन्वय के कारण शिफ्ट बदलाव पर विलंब।",
      language: "Hindi",
      status: "Pending",
      priority: "High",
      isRepeat: true,
      repeatCount: 4,
      filedDate: "2026-11-25",
      citizenAlias: "स्वास्थ्य मित्र (Demo)"
    },
    {
      id: "NIV-MP-2629",
      state: "Madhya Pradesh",
      district: "Maihar",
      department: "Public Works",
      category: "Pedestrian Paths",
      title: "Damaged walkway pavers near Temple Approach Corridor",
      description:
        "DEMO DATA: Interlocking tiles relaid ahead of weekend pilgrim footfall.",
      language: "English",
      status: "Resolved",
      priority: "Medium",
      isRepeat: false,
      repeatCount: 1,
      filedDate: "2026-11-22",
      citizenAlias: "Civic Walkers (Demo)"
    },
    {
      id: "NIV-MP-2630",
      state: "Madhya Pradesh",
      district: "Pandhurna",
      department: "Water Supply",
      category: "Leakage Control",
      title: "Main distribution joint leak at Orange Mandi Road",
      description:
        "DEMO DATA: Repeated pressure loss reported by adjoining residential lanes.",
      language: "English",
      status: "Pending",
      priority: "Medium",
      isRepeat: true,
      repeatCount: 3,
      filedDate: "2026-11-24",
      citizenAlias: "Citizen #PND-05 (Demo)"
    },
    {
      id: "NIV-MP-2631",
      state: "Madhya Pradesh",
      district: "Mauganj",
      department: "Revenue & Land Records",
      category: "Boundary Demarcation",
      title: "सीमांकन आवेदन का निर्धारित समय-सीमा में निराकरण न होना",
      description:
        "DEMO DATA: ईटीएस मशीन उपलब्धता की कमी से किसानों द्वारा पुनः शिकायत।",
      language: "Hindi",
      status: "In Progress",
      priority: "Medium",
      isRepeat: true,
      repeatCount: 3,
      filedDate: "2026-11-23",
      citizenAlias: "किसान समूह मऊगंज (Demo)"
    },
    {
      id: "NIV-MP-2632",
      state: "Madhya Pradesh",
      district: "Mandsaur",
      department: "Electricity & Grid",
      category: "Feeder Load",
      title: "Agricultural feeder voltage dip during irrigation schedule",
      description:
        "DEMO DATA: Capacitor bank maintenance completed; voltage stabilized.",
      language: "English",
      status: "Resolved",
      priority: "Medium",
      isRepeat: false,
      repeatCount: 1,
      filedDate: "2026-11-21",
      citizenAlias: "Citizen #MDS-11 (Demo)"
    },
    {
      id: "NIV-MP-2633",
      state: "Madhya Pradesh",
      district: "Damoh",
      department: "Healthcare Services",
      category: "Diagnostic Services",
      title: "जिला अस्पताल लैब रिपोर्ट वितरण में दो दिन की देरी",
      description:
        "DEMO DATA: सैंपल प्रोसेसिंग लोड बढ़ने से आउटपेशेंट रिपोर्ट समय पर नहीं मिल पा रही।",
      language: "Hindi",
      status: "Pending",
      priority: "Medium",
      isRepeat: false,
      repeatCount: 1,
      filedDate: "2026-11-24",
      citizenAlias: "रोगी कल्याण मंच (Demo)"
    },
    {
      id: "NIV-MP-2634",
      state: "Madhya Pradesh",
      district: "Betul",
      department: "Public Works",
      category: "Civic Infrastructure",
      title: "Community hall rainwater gutter blockage resolved",
      description:
        "DEMO DATA: Downspout cleared and roof waterproofing patched.",
      language: "English",
      status: "Resolved",
      priority: "Low",
      isRepeat: false,
      repeatCount: 1,
      filedDate: "2026-11-18",
      citizenAlias: "Ward Committee (Demo)"
    },
    {
      id: "NIV-MP-2635",
      state: "Madhya Pradesh",
      district: "Khargone",
      department: "Water Supply",
      category: "Pipeline & Supply",
      title: "Low tail-end water pressure in Sanawad Road Colony",
      description:
        "DEMO DATA: Air-release valve repaired and tail-end flow restored.",
      language: "English",
      status: "Resolved",
      priority: "Medium",
      isRepeat: false,
      repeatCount: 1,
      filedDate: "2026-11-20",
      citizenAlias: "Citizen #KGN-16 (Demo)"
    },
    {
      id: "NIV-MP-2636",
      state: "Madhya Pradesh",
      district: "Niwari",
      department: "Revenue & Land Records",
      category: "Certificate Issuance",
      title: "आय एवं निवास प्रमाण पत्र सत्यापन पोर्टल विलंब",
      description:
        "DEMO DATA: लोक सेवा केंद्र आवेदन 14 दिनों से सत्यापन स्तर पर लंबित।",
      language: "Hindi",
      status: "Resolved",
      priority: "Low",
      isRepeat: false,
      repeatCount: 1,
      filedDate: "2026-11-19",
      citizenAlias: "नागरिक सेवा निवाड़ी (Demo)"
    }
  ];

  // Knowledge base for department/category-linked root causes & preventive actions
  const ROOT_CAUSE_KNOWLEDGE = {
    "Water Supply": {
      title: "Aging Valve & Tail-End Pressure Loss",
      summary:
        "Repeat pipeline and borewell complaints correlate with corroded sluice valves, air-lock pockets, and unmonitored tail-end supply drops.",
      recommendationTitle: "Deploy Zonal Pressure Telemetry & Replace Corroded Valves",
      recommendationAction:
        "Audit high-repeat wards, replace leaking sluice gaskets, and install digital pressure loggers at tail-end junctions.",
      impact: "-38% est. repeat water complaints (Demo)"
    },
    "Roads & Transport": {
      title: "Sub-Base Drainage Failure & Cold-Mix Erosion",
      summary:
        "Repeated pothole and junction complaints occur where temporary cold-mix patches degrade under heavy axle loads and poor shoulder drainage.",
      recommendationTitle: "Schedule Hot-Mix Resurfacing with Shoulder Drainage",
      recommendationAction:
        "Replace recurring patchwork with full sub-base hot-mix paving and clear roadside stormwater outlets.",
      impact: "-46% est. re-opened road tickets (Demo)"
    },
    "Electricity & Grid": {
      title: "Peak-Hour Feeder Overload & Phase Imbalance",
      summary:
        "Voltage fluctuations and feeder tripping cluster during evening peak windows due to unbalanced distribution transformer loading.",
      recommendationTitle: "Rebalance 11kV Feeder Phases & Add Capacitor Banks",
      recommendationAction:
        "Redistribute evening commercial lighting loads across auxiliary feeders and schedule thermal hotspot inspections.",
      impact: "-34% est. outage complaints (Demo)"
    },
    "Sanitation & Waste": {
      title: "Route Compliance Gaps & Unscheduled Desilting",
      summary:
        "Overflowing bins and blocked sewer chambers repeat when compactor shift handovers lack GPS checkpoint alerts and pre-monsoon desilting.",
      recommendationTitle: "Enable GPS Beat Tracking & Weekly Jetting Desilting",
      recommendationAction:
        "Assign standby compactor coverage for high-density market beats and automate skipped-checkpoint alerts.",
      impact: "-42% est. repeat sanitation tickets (Demo)"
    },
    "Healthcare Services": {
      title: "Buffer Stock & Shift-Handover Coordination Lag",
      summary:
        "Pharmacy stockouts and emergency response delays stem from static monthly reorder thresholds and shift-change dispatch gaps.",
      recommendationTitle: "Automate Min-Max Pharmacy Reorders & Shift Handover",
      recommendationAction:
        "Set automated 14-day buffer alerts for essential medicines and overlap ambulance dispatch shift schedules.",
      impact: "-31% est. service delay reports (Demo)"
    },
    "Public Works": {
      title: "Delayed Preventive Civil Maintenance Cycles",
      summary:
        "Broken drain slabs and building seepage repeat when minor civil repairs wait for consolidated annual tenders.",
      recommendationTitle: "Create Rapid-Repair Zonal Rate Contracts",
      recommendationAction:
        "Use pre-approved micro-maintenance contracts for drain covers, school roofs, and pedestrian pavers within 72 hours.",
      impact: "-36% est. repeat civil hazards (Demo)"
    },
    "Revenue & Land Records": {
      title: "Manual Verification Bottlenecks & Equipment Queue",
      summary:
        "Land mutation, Khasra correction, and demarcation delays repeat due to pending digital sign-offs and shared survey equipment.",
      recommendationTitle: "Automate SLA Escalation & Pool Survey Kits",
      recommendationAction:
        "Trigger 15-day auto-reminders on pending tehsil verifications and schedule shared ETS demarcation camps.",
      impact: "-40% est. overdue revenue filings (Demo)"
    }
  };

  const INITIAL_NOTIFICATIONS = [
    {
      id: "NOTIF-MP-1",
      title: "Repeat Cluster Alert: Bhopal (भोपाल)",
      body: "Water Supply logged 2 linked repeat complaints (23 cumulative reports) in Kolar Road zone (DEMO DATA).",
      severity: "critical",
      time: "10 mins ago",
      read: false,
      filterDept: "Water Supply",
      filterDistrict: "Bhopal"
    },
    {
      id: "NOTIF-MP-2",
      title: "Top Hotspot District: Indore (इंदौर)",
      body: "Traffic signal sync & sewer overflow complaints flagged as recurring high-priority issues (DEMO DATA).",
      severity: "critical",
      time: "35 mins ago",
      read: false,
      filterDept: "all",
      filterDistrict: "Indore"
    },
    {
      id: "NOTIF-MP-3",
      title: "State-Wide AI Pattern Scan Ready",
      body: "Analyzed all 55 MP districts in demo dataset; Top 10 recurring district rankings updated.",
      severity: "info",
      time: "1 hour ago",
      read: false,
      filterDept: "all",
      filterDistrict: "all"
    },
    {
      id: "NOTIF-MP-4",
      title: "Emerging Issue: Satna & Rewa",
      body: "Bypass road damage (Satna) and 11kV feeder tripping (Rewa) marked high priority (DEMO DATA).",
      severity: "warning",
      time: "Yesterday",
      read: false,
      filterDept: "all",
      filterDistrict: "Satna"
    }
  ];

  /* ------------------------------------------------------------------------
     2. LocalStorage Persistence & Application State
     ------------------------------------------------------------------------ */
  function getTodayIsoDate() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function maskMobileNumber(rawMobile) {
    const digits = String(rawMobile || "").replace(/\D/g, "");
    if (!digits) return "";
    if (digits.length < 4) return "******";
    return `******${digits.slice(-4)}`;
  }

  function normalizeComplaint(record) {
    const rawDistrict = record.district === "Agar-Malwa" ? "Agar Malwa" : record.district;
    const districtName = DISTRICT_MAP.has(rawDistrict) ? rawDistrict : "Bhopal";
    return {
      ...record,
      state: record.state || MP_STATE.name,
      district: districtName,
      language: record.language === "Hindi" ? "Hindi" : "English",
      citizenAlias: record.citizenAlias || "Anonymous Citizen (Demo)",
      maskedContact: record.maskedContact || ""
    };
  }

  // Ensures every one of the 55 Madhya Pradesh districts has fictional DEMO DATA records
  function buildComplete55DistrictSeed() {
    const base = INITIAL_MP_COMPLAINTS.map(normalizeComplaint);
    const covered = new Set(base.map((c) => c.district));
    const statuses = ["Pending", "In Progress", "Resolved", "Escalated"];
    const priorities = ["High", "Medium", "Low"];
    let seq = 2637;

    MP_DISTRICTS.forEach((dist, idx) => {
      if (covered.has(dist.name)) return;

      const dept = MP_DEPARTMENTS[idx % MP_DEPARTMENTS.length];
      const cats = DEPARTMENT_CATEGORIES[dept] || ["General Service"];
      const cat = cats[idx % cats.length];
      const isHindi = idx % 2 === 1;
      const isRepeat = idx % 3 !== 2;
      const status = statuses[idx % statuses.length];
      const priority = priorities[idx % priorities.length];
      const day = String(18 + (idx % 12)).padStart(2, "0");

      base.push(
        normalizeComplaint({
          id: `NIV-MP-${seq++}`,
          state: "Madhya Pradesh",
          district: dist.name,
          department: dept,
          category: cat,
          title: isHindi
            ? `${dist.nameHi} वार्ड ${(idx % 12) + 1} में ${cat} से संबंधित डेमो शिकायत`
            : `${cat} service delivery complaint in ${dist.name} Ward ${(idx % 12) + 1}`,
          description: isHindi
            ? `DEMO DATA: ${dist.nameHi} (${dist.name}) के नागरिकों द्वारा ${dept} के अंतर्गत ${cat} हेतु काल्पनिक परीक्षण शिकायत।`
            : `DEMO DATA: Simulated fictional grievance for ${dist.name} under ${dept} (${cat}) for district-wise dashboard testing.`,
          language: isHindi ? "Hindi" : "English",
          status,
          priority,
          isRepeat,
          repeatCount: isRepeat ? 2 + (idx % 5) : 1,
          filedDate: `2026-11-${day}`,
          citizenAlias: isHindi ? `नागरिक ${dist.nameHi} (Demo)` : `Citizen #${dist.id} (Demo)`
        })
      );

      // Add a second resolved/follow-up demo record for half of these districts for richer district charts
      if (idx % 2 === 0) {
        const dept2 = MP_DEPARTMENTS[(idx + 2) % MP_DEPARTMENTS.length];
        const cat2 = (DEPARTMENT_CATEGORIES[dept2] || ["Civic Service"])[0];
        base.push(
          normalizeComplaint({
            id: `NIV-MP-${seq++}`,
            state: "Madhya Pradesh",
            district: dist.name,
            department: dept2,
            category: cat2,
            title: `${cat2} follow-up resolution log in ${dist.name}`,
            description: `DEMO DATA: Secondary fictional record showing resolved status under ${dept2} in ${dist.name}.`,
            language: "English",
            status: "Resolved",
            priority: "Low",
            isRepeat: false,
            repeatCount: 1,
            filedDate: `2026-11-${String(12 + (idx % 10)).padStart(2, "0")}`,
            citizenAlias: `Civic Forum ${dist.name} (Demo)`
          })
        );
      }
    });

    return base;
  }

  function saveComplaintsToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.complaints));
    } catch (_err) {
      // Ignore storage errors in restricted browser contexts
    }
  }

  function loadComplaintsFromStorage() {
    const seeded = buildComplete55DistrictSeed();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map(normalizeComplaint);
      }
    } catch (_err) {
      // Fall back to default seeded MP demo dataset
    }
    return seeded;
  }

  function loadPreventiveActions() {
    try {
      const raw = localStorage.getItem(ACTIONS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") return parsed;
      }
    } catch (_err) {
      // Ignore storage error
    }
    return {};
  }

  function savePreventiveActions() {
    try {
      localStorage.setItem(ACTIONS_STORAGE_KEY, JSON.stringify(state.preventiveActions));
    } catch (_err) {
      // Ignore storage error
    }
  }

  const state = {
    complaints: [],
    backendConnected: false,
    notifications: structuredClone(INITIAL_NOTIFICATIONS),
    preventiveActions: loadPreventiveActions(),
    activeRootCauseData: null,
    activeView: "overview",
    districtDisplayLang: "bilingual", // 'bilingual' | 'en' | 'hi'
    filters: {
      search: "",
      district: "all", // 'all' (All Madhya Pradesh) or exact district.name
      department: "all",
      category: "all",
      status: "all",
      language: "all",
      repeatOnly: false,
      kpiMode: "all"
    },
    directorySearch: "",
    directoryMode: "all",
    directorySort: "name", // 'name' | 'total' | 'repeat' | 'pending'
    directoryView: "cards", // 'cards' | 'table'
    filterKbdIdx: -1,
    regKbdIdx: -1,
    currentPage: 1,
    pageSize: 10,
    sortBy: "newest",
    notifFilter: "all",
    selectedComplaintId: null,
    lastCreatedComplaintId: null,
    lastAiSuggestion: null,
    deptHitboxes: [],
    districtHitboxes: []
  };

  state.complaints = loadComplaintsFromStorage();

  /* ------------------------------------------------------------------------
     2b. FastAPI Backend Client (fetch with localStorage Fallback)
     ------------------------------------------------------------------------ */
  function mapApiComplaint(row) {
    return normalizeComplaint({
      id: row.id,
      state: row.state,
      district: row.district,
      department: row.department,
      category: row.category,
      title: row.title,
      description: row.description,
      language: row.language,
      status: row.status,
      priority: row.priority,
      isRepeat: Boolean(row.is_repeat),
      repeatCount: Number(row.repeat_count || 1),
      filedDate: row.filed_date,
      citizenAlias: row.citizen_alias,
      maskedContact: row.masked_contact || "",
      officerActions: Array.isArray(row.officer_actions) ? row.officer_actions : []
    });
  }

  function updateBackendBadge(connected) {
    state.backendConnected = connected;
    if (dom.backendStatusText) {
      dom.backendStatusText.textContent = connected
        ? "FastAPI + SQLite Connected"
        : "LocalStorage Demo Mode";
    }
    if (dom.backendStatusDot) {
      dom.backendStatusDot.style.background = connected ? "#059669" : "#2563eb";
    }
  }

  async function apiRequest(path, options = {}, timeoutMs = 8000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(`${apiBaseUrl}${path}`, {
        headers: {
          "Content-Type": "application/json",
          ...(options.headers || {})
        },
        ...options,
        signal: controller.signal
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        let errMsg = `Request failed (${response.status})`;
        if (data && typeof data.detail === "string") {
          errMsg = data.detail;
        } else if (data && Array.isArray(data.detail) && data.detail[0]?.msg) {
          errMsg = data.detail[0].msg;
        }
        const err = new Error(errMsg);
        err.status = response.status;
        throw err;
      }
      return data;
    } finally {
      clearTimeout(timer);
    }
  }

  async function syncFromBackend(queryParams = "") {
    const suffix = queryParams ? `?${queryParams}` : "";
    let rows = null;

    try {
      rows = await apiRequest(`/complaints${suffix}`);
    } catch (_err) {
      // On a separate local static server (e.g. :8780), retry local FastAPI on :8000
      const isLocalHost =
        window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
      if (isLocalHost && apiBaseUrl === "/api") {
        apiBaseUrl = "http://127.0.0.1:8000/api";
        try {
          rows = await apiRequest(`/complaints${suffix}`);
        } catch (_retryErr) {
          updateBackendBadge(false);
          return;
        }
      } else {
        updateBackendBadge(false);
        return;
      }
    }

    if (Array.isArray(rows)) {
      state.complaints = rows.map(mapApiComplaint);
      saveComplaintsToStorage();
      updateBackendBadge(true);

      try {
        const rc = await apiRequest("/root-causes?district=all");
        if (rc && Array.isArray(rc.clusters)) {
          rc.clusters.forEach((cl) => {
            if (cl.action_status && cl.action_status !== "Pending Review") {
              state.preventiveActions[cl.action_id] = {
                status: cl.action_status,
                officer_name: cl.officer_name || "",
                review_note: cl.review_note || "",
                reviewed_at: cl.reviewed_at || ""
              };
            }
          });
          savePreventiveActions();
        }
      } catch (_rcErr) {
        // Keep local preventive actions if root cause sync fails
      }

      updateScopedDepartmentAndCategorySelects();
      renderDashboard();
    }
  }

  /* ------------------------------------------------------------------------
     3. DOM References
     ------------------------------------------------------------------------ */
  const dom = {
    sidebar: document.getElementById("sidebar"),
    sidebarBackdrop: document.getElementById("sidebarBackdrop"),
    mobileMenuBtn: document.getElementById("mobileMenuBtn"),
    closeSidebarBtn: document.getElementById("closeSidebarBtn"),
    navItems: document.querySelectorAll(".nav-item"),
    navNotifBadge: document.getElementById("navNotifBadge"),
    topbarNotifBtn: document.getElementById("topbarNotifBtn"),
    topbarNotifBadge: document.getElementById("topbarNotifBadge"),

    pageTitle: document.getElementById("pageTitle"),
    pageSubtitle: document.getElementById("pageSubtitle"),
    scopeBadge: document.getElementById("scopeBadge"),
    districtDisplayLang: document.getElementById("districtDisplayLang"),

    globalSearchInput: document.getElementById("globalSearchInput"),
    openRegisterBtn: document.getElementById("openRegisterBtn"),
    exportCsvBtn: document.getElementById("exportCsvBtn"),
    resetDemoBtn: document.getElementById("resetDemoBtn"),
    backendStatusDot: document.getElementById("backendStatusDot"),
    backendStatusText: document.getElementById("backendStatusText"),

    // Filter Bar & Searchable District Combobox
    filterBar: document.getElementById("filterBar"),
    filterDistrictCombobox: document.getElementById("filterDistrictCombobox"),
    filterDistrictBtn: document.getElementById("filterDistrictBtn"),
    filterDistrictLabel: document.getElementById("filterDistrictLabel"),
    filterDistrictMenu: document.getElementById("filterDistrictMenu"),
    filterDistrictSearch: document.getElementById("filterDistrictSearch"),
    filterDistrictOptions: document.getElementById("filterDistrictOptions"),
    filterDepartment: document.getElementById("filterDepartment"),
    filterCategory: document.getElementById("filterCategory"),
    filterStatus: document.getElementById("filterStatus"),
    filterLanguage: document.getElementById("filterLanguage"),
    filterRepeatBtn: document.getElementById("filterRepeatBtn"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),
    activeFilterSummary: document.getElementById("activeFilterSummary"),

    // Sections
    kpiSection: document.getElementById("kpiSection"),
    analyticsSection: document.getElementById("analyticsSection"),
    deptChartCard: document.getElementById("deptChartCard"),
    districtChartCard: document.getElementById("districtChartCard"),
    allDistrictsSection: document.getElementById("allDistrictsSection"),
    aiSection: document.getElementById("aiSection"),
    registerSection: document.getElementById("registerSection"),
    operationsSection: document.getElementById("operationsSection"),
    complaintsSection: document.getElementById("complaintsSection"),
    notificationsSection: document.getElementById("notificationsSection"),

    // KPIs
    kpiCards: document.querySelectorAll(".kpi-card"),
    kpiTotalLabel: document.getElementById("kpiTotalLabel"),
    kpiTotalValue: document.getElementById("kpiTotalValue"),
    kpiTotalMeta: document.getElementById("kpiTotalMeta"),
    kpiResolvedValue: document.getElementById("kpiResolvedValue"),
    kpiResolvedMeta: document.getElementById("kpiResolvedMeta"),
    kpiPendingValue: document.getElementById("kpiPendingValue"),
    kpiPendingMeta: document.getElementById("kpiPendingMeta"),
    kpiRepeatValue: document.getElementById("kpiRepeatValue"),
    kpiRepeatMeta: document.getElementById("kpiRepeatMeta"),

    // Charts & Top 10 / 55-District Matrix
    deptChartTitle: document.getElementById("deptChartTitle"),
    deptChartSubtitle: document.getElementById("deptChartSubtitle"),
    deptChartCanvas: document.getElementById("deptChartCanvas"),
    deptChartTooltip: document.getElementById("deptChartTooltip"),
    deptSummaryList: document.getElementById("deptSummaryList"),

    districtChartTitle: document.getElementById("districtChartTitle"),
    districtChartSubtitle: document.getElementById("districtChartSubtitle"),
    districtChartCanvas: document.getElementById("districtChartCanvas"),
    districtChartTooltip: document.getElementById("districtChartTooltip"),
    subpanelListTitle: document.getElementById("subpanelListTitle"),
    top10RecurringGrid: document.getElementById("top10RecurringGrid"),

    districtDirectoryCount: document.getElementById("districtDirectoryCount"),
    directorySearchInput: document.getElementById("directorySearchInput"),
    directoryFilterMode: document.getElementById("directoryFilterMode"),
    directorySortMode: document.getElementById("directorySortMode"),
    dirViewCardsBtn: document.getElementById("dirViewCardsBtn"),
    dirViewTableBtn: document.getElementById("dirViewTableBtn"),
    all55DistrictsGrid: document.getElementById("all55DistrictsGrid"),
    all55DistrictsTableWrap: document.getElementById("all55DistrictsTableWrap"),
    all55DistrictsTableBody: document.getElementById("all55DistrictsTableBody"),

    // AI & Root Cause Analytics Section
    aiSectionHeading: document.getElementById("aiSectionHeading"),
    aiSectionDesc: document.getElementById("aiSectionDesc"),
    officerReviewerName: document.getElementById("officerReviewerName"),
    rcTrendCanvas: document.getElementById("rcTrendCanvas"),
    interventionTrendCanvas: document.getElementById("interventionTrendCanvas"),
    rcAffectedDeptsChips: document.getElementById("rcAffectedDeptsChips"),
    actionStatusTracker: document.getElementById("actionStatusTracker"),
    reanalyzeBtn: document.getElementById("reanalyzeBtn"),
    aiInsightsList: document.getElementById("aiInsightsList"),
    rootCausesList: document.getElementById("rootCausesList"),
    recommendationsList: document.getElementById("recommendationsList"),

    // Registration Form
    regForm: document.getElementById("complaintRegistrationForm"),
    regPortalTitle: document.getElementById("regPortalTitle"),
    regPortalSubtitle: document.getElementById("regPortalSubtitle"),
    regPrivacyText: document.getElementById("regPrivacyText"),
    regState: document.getElementById("regState"),
    regDistrictValue: document.getElementById("regDistrictValue"),
    regDistrictCombobox: document.getElementById("regDistrictCombobox"),
    regDistrictBtn: document.getElementById("regDistrictBtn"),
    regDistrictLabel: document.getElementById("regDistrictLabel"),
    regDistrictMenu: document.getElementById("regDistrictMenu"),
    regDistrictSearch: document.getElementById("regDistrictSearch"),
    regDistrictOptions: document.getElementById("regDistrictOptions"),
    regDepartment: document.getElementById("regDepartment"),
    regCategory: document.getElementById("regCategory"),
    regCitizenName: document.getElementById("regCitizenName"),
    regMobileNumber: document.getElementById("regMobileNumber"),
    regDate: document.getElementById("regDate"),
    regDescription: document.getElementById("regDescription"),
    regPriority: document.getElementById("regPriority"),
    regIsRepeat: document.getElementById("regIsRepeat"),
    regCharCount: document.getElementById("regCharCount"),
    regResetBtn: document.getElementById("regResetBtn"),
    regAiAnalyzeBtn: document.getElementById("regAiAnalyzeBtn"),
    regSubmitBtn: document.getElementById("regSubmitBtn"),
    regAiPreviewCard: document.getElementById("regAiPreviewCard"),
    regAiEngineBadge: document.getElementById("regAiEngineBadge"),
    regAiReviewBadge: document.getElementById("regAiReviewBadge"),
    regApplyAiBtn: document.getElementById("regApplyAiBtn"),
    regAiPreviewBody: document.getElementById("regAiPreviewBody"),
    regSuccessBanner: document.getElementById("regSuccessBanner"),
    regSuccessHeading: document.getElementById("regSuccessHeading"),
    regSuccessId: document.getElementById("regSuccessId"),
    regSuccessMeta: document.getElementById("regSuccessMeta"),
    regInspectCreatedBtn: document.getElementById("regInspectCreatedBtn"),
    regGoOverviewBtn: document.getElementById("regGoOverviewBtn"),
    regDismissSuccessBtn: document.getElementById("regDismissSuccessBtn"),

    lblRegState: document.getElementById("lblRegState"),
    lblRegDistrict: document.getElementById("lblRegDistrict"),
    lblRegDepartment: document.getElementById("lblRegDepartment"),
    lblRegCategory: document.getElementById("lblRegCategory"),
    lblRegCitizenName: document.getElementById("lblRegCitizenName"),
    lblRegMobileNumber: document.getElementById("lblRegMobileNumber"),
    lblRegDate: document.getElementById("lblRegDate"),
    lblRegLanguage: document.getElementById("lblRegLanguage"),
    lblRegPriority: document.getElementById("lblRegPriority"),
    lblRegRepeat: document.getElementById("lblRegRepeat"),
    lblRegDescription: document.getElementById("lblRegDescription"),

    // Table & Notifications
    complaintsTableTitle: document.getElementById("complaintsTableTitle"),
    tableCountBadge: document.getElementById("tableCountBadge"),
    tableIdSearchInput: document.getElementById("tableIdSearchInput"),
    sortSelect: document.getElementById("sortSelect"),
    pageSizeSelect: document.getElementById("pageSizeSelect"),
    complaintsTableBody: document.getElementById("complaintsTableBody"),
    tableEmptyState: document.getElementById("tableEmptyState"),
    emptyResetBtn: document.getElementById("emptyResetBtn"),
    tablePaginationBar: document.getElementById("tablePaginationBar"),
    paginationInfo: document.getElementById("paginationInfo"),
    paginationControls: document.getElementById("paginationControls"),
    quickStatusButtons: document.querySelectorAll("[data-quick-status]"),
    complaintsTableBody: document.getElementById("complaintsTableBody"),
    tableEmptyState: document.getElementById("tableEmptyState"),
    emptyResetBtn: document.getElementById("emptyResetBtn"),

    notifUnreadBadge: document.getElementById("notifUnreadBadge"),
    markAllReadBtn: document.getElementById("markAllReadBtn"),
    notifFilterChips: document.querySelectorAll(".notif-filters .chip"),
    notificationsList: document.getElementById("notificationsList"),

    // Detail Modal
    complaintDetailModal: document.getElementById("complaintDetailModal"),
    closeDetailModalBtn: document.getElementById("closeDetailModalBtn"),
    detailModalId: document.getElementById("detailModalId"),
    detailModalTitle: document.getElementById("detailModalTitle"),
    detailModalBody: document.getElementById("detailModalBody"),
    detailStatusSelect: document.getElementById("detailStatusSelect"),
    saveDetailStatusBtn: document.getElementById("saveDetailStatusBtn"),

    toastContainer: document.getElementById("toastContainer")
  };

  /* ------------------------------------------------------------------------
     4. Formatting, Bilingual District Helpers & Data Aggregation
     ------------------------------------------------------------------------ */
  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = String(text);
    return div.innerHTML;
  }

  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    dom.toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
  }

  function formatDistrictLabel(districtName, mode = state.districtDisplayLang) {
    const info = DISTRICT_MAP.get(districtName);
    if (!info) return districtName;
    if (mode === "hi") return info.nameHi;
    if (mode === "en") return info.name;
    return `${info.name} (${info.nameHi})`;
  }

  // Complaints scoped by active District selection ("all" or specific MP district)
  function getDistrictScopedComplaints() {
    if (state.filters.district === "all") return state.complaints;
    return state.complaints.filter((c) => c.district === state.filters.district);
  }

  // Scope used for KPIs & charts (respects district + search + department + category + language)
  function getBaseScopedComplaints() {
    const q = state.filters.search.trim().toLowerCase();
    return getDistrictScopedComplaints().filter((item) => {
      if (state.filters.department !== "all" && item.department !== state.filters.department) {
        return false;
      }
      if (state.filters.category !== "all" && item.category !== state.filters.category) {
        return false;
      }
      if (state.filters.language !== "all" && item.language !== state.filters.language) {
        return false;
      }
      if (q) {
        const distObj = DISTRICT_MAP.get(item.district);
        const haystack = [
          item.id,
          item.title,
          item.category,
          item.department,
          item.district,
          distObj ? distObj.nameHi : "",
          item.citizenAlias,
          item.language,
          item.description
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }

  // Full filter for the Complaints Table
  function getFilteredComplaints() {
    const filtered = getBaseScopedComplaints().filter((item) => {
      if (state.filters.status !== "all") {
        if (state.filters.status === "open") {
          if (item.status === "Resolved") return false;
        } else if (item.status !== state.filters.status) {
          return false;
        }
      }
      if (state.filters.repeatOnly && !item.isRepeat) {
        return false;
      }
      return true;
    });

    const priorityRank = { High: 3, Medium: 2, Low: 1 };
    filtered.sort((a, b) => {
      if (state.sortBy === "priority") {
        return (priorityRank[b.priority] || 0) - (priorityRank[a.priority] || 0);
      }
      if (state.sortBy === "repeat") {
        return b.repeatCount - a.repeatCount;
      }
      return b.filedDate.localeCompare(a.filedDate) || b.id.localeCompare(a.id);
    });

    return filtered;
  }

  // Aggregate metrics for all 55 Madhya Pradesh districts
  function computeAllDistrictStats() {
    return MP_DISTRICTS.map((dist) => {
      const list = state.complaints.filter((c) => c.district === dist.name);
      const resolved = list.filter((c) => c.status === "Resolved").length;
      const pending = list.filter((c) => c.status !== "Resolved").length;
      const repeat = list.filter((c) => c.isRepeat).length;
      const repeatScore = list.reduce((sum, c) => sum + (c.isRepeat ? c.repeatCount : 0), 0);

      const deptCounts = {};
      list.forEach((c) => {
        deptCounts[c.department] = (deptCounts[c.department] || 0) + 1;
      });
      const topDeptEntry = Object.entries(deptCounts).sort((a, b) => b[1] - a[1])[0];

      return {
        ...dist,
        total: list.length,
        resolved,
        pending,
        repeat,
        repeatScore,
        topDepartment: topDeptEntry ? topDeptEntry[0] : "—"
      };
    });
  }

  /* ------------------------------------------------------------------------
     5. Searchable District Comboboxes & Dropdown Population
     ------------------------------------------------------------------------ */
  function renderFilterDistrictOptions(query = "") {
    const q = query.trim().toLowerCase();
    const allStats = computeAllDistrictStats();

    const matches = allStats.filter((d) => {
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.nameHi.toLowerCase().includes(q) ||
        d.division.toLowerCase().includes(q)
      );
    });

    const items = [];
    if (!q || "all madhya pradesh".includes(q) || "मध्य प्रदेश".includes(q) || "mp".includes(q)) {
      items.push(`
        <button
          class="combobox-option ${state.filters.district === "all" ? "selected" : ""}"
          data-filter-district="all"
          type="button"
          role="option"
        >
          <span>All Madhya Pradesh</span>
          <span class="combobox-option-sub">55 Districts · ${state.complaints.length} total</span>
        </button>
      `);
    }

    matches.forEach((d) => {
      items.push(`
        <button
          class="combobox-option ${state.filters.district === d.name ? "selected" : ""}"
          data-filter-district="${escapeHtml(d.name)}"
          type="button"
          role="option"
        >
          <span>${escapeHtml(formatDistrictLabel(d.name))}</span>
          <span class="combobox-option-sub">${d.total} cases</span>
        </button>
      `);
    });

    state.filterKbdIdx = -1;
    dom.filterDistrictOptions.innerHTML =
      items.length > 0 ? items.join("") : '<div class="combobox-empty">No matching MP district found</div>';
  }

  function renderRegDistrictOptions(query = "") {
    const q = query.trim().toLowerCase();
    const currentVal = dom.regDistrictValue.value;

    const matches = MP_DISTRICTS.filter((d) => {
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.nameHi.toLowerCase().includes(q) ||
        d.division.toLowerCase().includes(q)
      );
    });

    state.regKbdIdx = -1;
    if (matches.length === 0) {
      dom.regDistrictOptions.innerHTML = '<div class="combobox-empty">No matching MP district</div>';
      return;
    }

    dom.regDistrictOptions.innerHTML = matches
      .map(
        (d) => `
        <button
          class="combobox-option ${currentVal === d.name ? "selected" : ""}"
          data-reg-district="${escapeHtml(d.name)}"
          type="button"
          role="option"
        >
          <span>${escapeHtml(formatDistrictLabel(d.name))}</span>
          <span class="combobox-option-sub">${escapeHtml(d.division)} Div.</span>
        </button>
      `
      )
      .join("");
  }

  function selectFilterDistrict(districtName) {
    state.filters.district = districtName;
    state.currentPage = 1;
    // Reset department/category if they don't exist in the newly chosen district
    updateScopedDepartmentAndCategorySelects();

    dom.filterDistrictLabel.textContent =
      districtName === "all"
        ? "All Madhya Pradesh"
        : formatDistrictLabel(districtName);

    closeCombobox(dom.filterDistrictMenu, dom.filterDistrictBtn);
    renderFilterDistrictOptions(dom.filterDistrictSearch.value);
    renderDashboard();
  }

  function updateScopedDepartmentAndCategorySelects() {
    const districtScoped = getDistrictScopedComplaints();

    // When a specific district is selected, show only that district's departments (or all if 0 records)
    const activeDepts =
      state.filters.district === "all"
        ? MP_DEPARTMENTS
        : Array.from(new Set(districtScoped.map((c) => c.department)));
    const deptChoices = activeDepts.length > 0 ? activeDepts : MP_DEPARTMENTS;

    if (state.filters.department !== "all" && !deptChoices.includes(state.filters.department)) {
      state.filters.department = "all";
    }

    dom.filterDepartment.innerHTML = '<option value="all">All Departments</option>';
    deptChoices.forEach((dept) => {
      const opt = document.createElement("option");
      opt.value = dept;
      opt.textContent = dept;
      dom.filterDepartment.appendChild(opt);
    });
    dom.filterDepartment.value = state.filters.department;

    // Categories scoped strictly to active district (+ active department if chosen)
    const catSource = districtScoped.filter(
      (c) => state.filters.department === "all" || c.department === state.filters.department
    );
    const activeCats =
      state.filters.district === "all" && state.filters.department === "all"
        ? Object.values(DEPARTMENT_CATEGORIES).flat()
        : Array.from(new Set(catSource.map((c) => c.category)));

    if (state.filters.category !== "all" && !activeCats.includes(state.filters.category)) {
      state.filters.category = "all";
    }

    dom.filterCategory.innerHTML = '<option value="all">All Categories</option>';
    activeCats.forEach((cat) => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      dom.filterCategory.appendChild(opt);
    });
    dom.filterCategory.value = state.filters.category;
  }

  function populateRegistrationSelects() {
    dom.regDepartment.innerHTML = '<option value="">Select department...</option>';
    MP_DEPARTMENTS.forEach((dept) => {
      const opt = document.createElement("option");
      opt.value = dept;
      opt.textContent = dept;
      dom.regDepartment.appendChild(opt);
    });

    populateRegCategoryOptions("");

    const today = getTodayIsoDate();
    dom.regDate.value = today;
    dom.regDate.max = today;
  }

  function populateRegCategoryOptions(selectedDept) {
    const categories =
      selectedDept && DEPARTMENT_CATEGORIES[selectedDept]
        ? DEPARTMENT_CATEGORIES[selectedDept]
        : Object.values(DEPARTMENT_CATEGORIES).flat();

    dom.regCategory.innerHTML = '<option value="">Select complaint category...</option>';
    categories.forEach((cat) => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      dom.regCategory.appendChild(opt);
    });
  }

  function openCombobox(menuEl, btnEl, searchEl) {
    menuEl.classList.remove("hidden");
    btnEl.setAttribute("aria-expanded", "true");
    if (searchEl) {
      searchEl.value = "";
      if (searchEl === dom.filterDistrictSearch) renderFilterDistrictOptions("");
      if (searchEl === dom.regDistrictSearch) renderRegDistrictOptions("");
      setTimeout(() => searchEl.focus(), 20);
    }
  }

  function closeCombobox(menuEl, btnEl) {
    menuEl.classList.add("hidden");
    btnEl.setAttribute("aria-expanded", "false");
  }

  /* ------------------------------------------------------------------------
     6. Rendering: KPIs, Scope Header, Directory & View Switching
     ------------------------------------------------------------------------ */
  function renderScopeHeaders() {
    const isAllMP = state.filters.district === "all";
    const districtLabel = isAllMP
      ? "All Madhya Pradesh"
      : formatDistrictLabel(state.filters.district);

    dom.scopeBadge.textContent = isAllMP ? "All Madhya Pradesh (55 Districts)" : districtLabel;
    dom.filterDistrictLabel.textContent = districtLabel;
    dom.kpiTotalLabel.textContent = isAllMP ? "Total Complaints (MP)" : `District Complaints`;

    dom.deptChartTitle.textContent = isAllMP
      ? "Department-wise Complaints across MP"
      : `Departments in ${districtLabel}`;
    dom.deptChartSubtitle.textContent = isAllMP
      ? "Total vs. Resolved vs. Repeat across Madhya Pradesh (click bar to filter)"
      : `Complaints by department strictly inside ${districtLabel}`;

    dom.districtChartTitle.textContent = isAllMP
      ? "District Comparison & Top 10 Recurring Issues"
      : `Category Breakdown in ${districtLabel}`;
    dom.districtChartSubtitle.textContent = isAllMP
      ? "Highest-load MP districts by volume & repeat density (click bar to select district)"
      : `Complaint categories & repeat concentration strictly inside ${districtLabel}`;

    dom.subpanelListTitle.textContent = isAllMP
      ? "Top 10 Districts with Recurring Issues"
      : `Categories in ${districtLabel}`;

    dom.aiSectionHeading.textContent = isAllMP
      ? "District-Wise Root Cause Analytics (Madhya Pradesh)"
      : `District Root Cause Analytics — ${districtLabel}`;
    dom.aiSectionDesc.textContent = isAllMP
      ? "Clustering recurring public service issues across all 55 Madhya Pradesh districts with supporting complaint evidence and officer review."
      : `Displaying recurring clusters, possible root-cause hypotheses, supporting evidence, and officer-reviewed preventive actions strictly for ${districtLabel}.`;

    dom.complaintsTableTitle.textContent = isAllMP
      ? "Recent Complaints Registry (Madhya Pradesh)"
      : `Complaints Registry — ${districtLabel}`;
  }

  function renderKPIs(scoped) {
    const total = scoped.length;
    const resolved = scoped.filter((c) => c.status === "Resolved").length;
    const pending = scoped.filter((c) => c.status !== "Resolved").length;
    const repeat = scoped.filter((c) => c.isRepeat).length;
    const resolutionRate = total ? Math.round((resolved / total) * 100) : 0;
    const repeatRate = total ? Math.round((repeat / total) * 100) : 0;

    dom.kpiTotalValue.textContent = total;
    dom.kpiTotalMeta.textContent =
      state.filters.district === "all" ? "Across 55 MP districts (DEMO DATA)" : `${formatDistrictLabel(state.filters.district, "en")} DEMO DATA`;

    dom.kpiResolvedValue.textContent = resolved;
    dom.kpiResolvedMeta.textContent = `${resolutionRate}% demo resolution rate`;

    dom.kpiPendingValue.textContent = pending;
    const escalatedCount = scoped.filter((c) => c.status === "Escalated").length;
    dom.kpiPendingMeta.textContent = `${escalatedCount} escalated · open SLA`;

    dom.kpiRepeatValue.textContent = repeat;
    dom.kpiRepeatMeta.textContent = `${repeatRate}% recurring flags`;

    dom.kpiCards.forEach((card) => {
      const mode = card.dataset.kpiFilter;
      card.classList.toggle("active-kpi", mode === state.filters.kpiMode && mode !== "all");
    });
  }

  function renderFilterSummary(filteredCount) {
    const parts = [];
    if (state.filters.district !== "all") parts.push(formatDistrictLabel(state.filters.district));
    if (state.filters.department !== "all") parts.push(state.filters.department);
    if (state.filters.category !== "all") parts.push(state.filters.category);
    if (state.filters.status !== "all") {
      parts.push(state.filters.status === "open" ? "Pending / Open" : state.filters.status);
    }
    if (state.filters.language !== "all") parts.push(state.filters.language);
    if (state.filters.repeatOnly) parts.push("Repeat Only");
    if (state.filters.search.trim()) parts.push(`Search: "${state.filters.search.trim()}"`);

    dom.activeFilterSummary.textContent =
      parts.length === 0
        ? `Showing all ${filteredCount} Madhya Pradesh demo records`
        : `Showing ${filteredCount} demo records (${parts.join(" · ")})`;
  }

  function renderAll55DistrictsMatrix() {
    if (dom.allDistrictsSection.classList.contains("hidden")) return;

    const q = state.directorySearch.trim().toLowerCase();
    const allStats = computeAllDistrictStats();

    const filteredStats = allStats.filter((d) => {
      if (state.directoryMode === "active" && d.total === 0) return false;
      if (state.directoryMode === "repeat" && d.repeat === 0) return false;
      if (q) {
        return (
          d.name.toLowerCase().includes(q) ||
          d.nameHi.toLowerCase().includes(q) ||
          d.division.toLowerCase().includes(q)
        );
      }
      return true;
    });

    filteredStats.sort((a, b) => {
      if (state.directorySort === "total") return b.total - a.total || a.name.localeCompare(b.name);
      if (state.directorySort === "repeat") return b.repeat - a.repeat || b.total - a.total;
      if (state.directorySort === "pending") return b.pending - a.pending || b.total - a.total;
      return a.id - b.id;
    });

    dom.districtDirectoryCount.textContent = `${filteredStats.length} of ${MP_DISTRICTS.length} Districts`;

    const isTable = state.directoryView === "table";
    dom.dirViewCardsBtn.classList.toggle("active", !isTable);
    dom.dirViewTableBtn.classList.toggle("active", isTable);
    dom.all55DistrictsGrid.classList.toggle("hidden", isTable);
    dom.all55DistrictsTableWrap.classList.toggle("hidden", !isTable);

    if (filteredStats.length === 0) {
      dom.all55DistrictsGrid.innerHTML =
        '<div class="empty-state"><p>No Madhya Pradesh districts match your directory filter.</p></div>';
      dom.all55DistrictsTableBody.innerHTML =
        '<tr><td colspan="10"><div class="empty-state"><p>No Madhya Pradesh districts match your filter.</p></div></td></tr>';
      return;
    }

    dom.all55DistrictsGrid.innerHTML = filteredStats
      .map((d) => {
        const isSelected = state.filters.district === d.name;
        const badgeClass =
          d.repeat >= 2 ? "badge-high" : d.total > 0 && d.pending > 0 ? "badge-medium" : d.total > 0 ? "badge-resolved" : "badge-low";
        const badgeLabel =
          d.repeat >= 2 ? "Hotspot" : d.total > 0 && d.pending > 0 ? "Active" : d.total > 0 ? "Resolved" : "0 Demo";
        const primaryName =
          state.districtDisplayLang === "hi" ? d.nameHi : d.name;
        const secondaryName =
          state.districtDisplayLang === "bilingual" ? d.nameHi : `${d.division} Div.`;

        return `
          <button class="mp-dist-card ${isSelected ? "active" : ""}" data-matrix-district="${escapeHtml(d.name)}" type="button">
            <div class="mp-dist-top">
              <div>
                <div class="mp-dist-name">${d.id}. ${escapeHtml(primaryName)}</div>
                <div class="mp-dist-hi">${escapeHtml(secondaryName)}</div>
              </div>
              <span class="badge ${badgeClass}">${badgeLabel}</span>
            </div>
            <div class="mp-dist-metrics">
              <span><strong>${d.total}</strong> total</span>
              <span><strong>${d.resolved}</strong> res.</span>
              <span><strong>${d.pending}</strong> pend.</span>
              <span><strong>${d.repeat}</strong> rep.</span>
            </div>
          </button>
        `;
      })
      .join("");

    dom.all55DistrictsTableBody.innerHTML = filteredStats
      .map((d) => {
        const isSelected = state.filters.district === d.name;
        const resPct = d.total ? Math.round((d.resolved / d.total) * 100) : 0;
        const badgeClass =
          d.repeat >= 2 ? "badge-high" : d.total > 0 && d.pending > 0 ? "badge-medium" : d.total > 0 ? "badge-resolved" : "badge-low";
        const badgeLabel =
          d.repeat >= 2 ? "Hotspot" : d.total > 0 && d.pending > 0 ? "Active" : d.total > 0 ? "Resolved" : "0 Demo";

        return `
          <tr class="${isSelected ? "district-stats-row-active" : ""}">
            <td class="complaint-id-cell">${d.id}</td>
            <td>
              <div class="complaint-summary-title">${escapeHtml(d.name)}</div>
              <div class="complaint-summary-tags">${escapeHtml(d.nameHi)}</div>
            </td>
            <td>${escapeHtml(d.division)}</td>
            <td><strong>${d.total}</strong></td>
            <td>${d.resolved}</td>
            <td>${d.pending}</td>
            <td>${d.repeat}</td>
            <td>${resPct}%</td>
            <td><span class="badge ${badgeClass}">${badgeLabel}</span></td>
            <td>
              <button class="btn btn-sm ${isSelected ? "btn-primary" : "btn-outline"}" data-matrix-district="${escapeHtml(d.name)}" type="button">
                ${isSelected ? "Selected" : "Filter"}
              </button>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  const VIEW_META = {
    overview: {
      title: "Madhya Pradesh Overview",
      subtitle: "From Complaints to Solutions with AI — State & district-wise grievance analytics across MP (DEMO DATA)"
    },
    register: {
      title: "Register Complaint (MP)",
      subtitle: "Submit a demo grievance in Hindi or English for any of the 55 Madhya Pradesh districts"
    },
    districts: {
      title: "MP 55 Districts Dashboard",
      subtitle: "State-level matrix, district comparisons, and Top 10 recurring issue hotspots across Madhya Pradesh"
    },
    departments: {
      title: "Department Analytics (MP)",
      subtitle: "Department-wise complaint volume, resolution rates, and recurring tickets across active MP scope"
    },
    complaints: {
      title: "Complaints Registry",
      subtitle: "Search, filter, inspect, and update demo grievances across Madhya Pradesh districts"
    },
    insights: {
      title: "AI Insights & Root Causes",
      subtitle: "District-wise pattern analysis discovering repeated problems, similar complaints, and preventive steps"
    },
    notifications: {
      title: "Notifications & Alerts",
      subtitle: "Simulated Madhya Pradesh district escalation alerts and AI pattern scan notices"
    }
  };

  function applyActiveView() {
    const view = state.activeView;
    const meta = VIEW_META[view] || VIEW_META.overview;
    dom.pageTitle.textContent = meta.title;
    dom.pageSubtitle.textContent = meta.subtitle;

    dom.navItems.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === view);
    });

    const showKpi = view === "overview" || view === "complaints" || view === "districts";
    const showDept = view === "overview" || view === "departments";
    const showDistrict = view === "overview" || view === "districts";
    const showAnalytics = showDept || showDistrict;
    const showDirectory = view === "overview" || view === "districts";
    const showAi = view === "overview" || view === "insights";
    const showRegister = view === "overview" || view === "register";
    const showComplaints = view === "overview" || view === "complaints" || view === "register";
    const showNotifications = view === "overview" || view === "notifications";
    const showOperations = showComplaints || showNotifications;

    dom.kpiSection.classList.toggle("hidden", !showKpi);
    dom.analyticsSection.classList.toggle("hidden", !showAnalytics);
    dom.deptChartCard.classList.toggle("hidden", !showDept);
    dom.districtChartCard.classList.toggle("hidden", !showDistrict);
    dom.analyticsSection.classList.toggle("single-focus", showDept !== showDistrict);

    dom.allDistrictsSection.classList.toggle("hidden", !showDirectory);
    dom.aiSection.classList.toggle("hidden", !showAi);
    dom.registerSection.classList.toggle("hidden", !showRegister);

    dom.operationsSection.classList.toggle("hidden", !showOperations);
    dom.complaintsSection.classList.toggle("hidden", !showComplaints);
    dom.notificationsSection.classList.toggle("hidden", !showNotifications);
    dom.operationsSection.classList.toggle("single-focus", showComplaints !== showNotifications);

    dom.filterBar.classList.toggle("hidden", view === "notifications");

    renderAll55DistrictsMatrix();
    if (showAnalytics) {
      requestAnimationFrame(() => {
        renderCharts(getBaseScopedComplaints());
      });
    }
    if (showAi && state.activeRootCauseData) {
      requestAnimationFrame(() => {
        drawComplaintTrendChart(state.activeRootCauseData.trend_series);
        drawInterventionTrendChart(state.activeRootCauseData.intervention_trend);
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. Custom Pure HTML5 Canvas Charts
     ------------------------------------------------------------------------ */
  function setupHiDPICanvas(canvas) {
    const rect = canvas.parentElement.getBoundingClientRect();
    const width = Math.max(rect.width, 280);
    const height = Math.max(rect.height, 240);
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, width, height };
  }

  function drawRoundedBar(ctx, x, y, w, h, radius) {
    if (h <= 0 || w <= 0) return;
    const r = Math.min(radius, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
  }

  function renderCharts(scopedComplaints) {
    drawDepartmentChart(scopedComplaints);
    drawComparisonChart(scopedComplaints);
  }

  function drawDepartmentChart(scoped) {
    if (dom.deptChartCard.classList.contains("hidden")) return;

    const deptList =
      state.filters.district === "all"
        ? MP_DEPARTMENTS
        : Array.from(new Set(scoped.map((c) => c.department)));
    const activeDepts = deptList.length > 0 ? deptList : MP_DEPARTMENTS;

    const stats = activeDepts.map((dept) => {
      const list = scoped.filter((c) => c.department === dept);
      return {
        dept,
        shortLabel: dept.split(" ")[0],
        total: list.length,
        resolved: list.filter((c) => c.status === "Resolved").length,
        repeat: list.filter((c) => c.isRepeat).length
      };
    });

    const { ctx, width, height } = setupHiDPICanvas(dom.deptChartCanvas);
    ctx.clearRect(0, 0, width, height);

    const pad = { top: 18, right: 16, bottom: 44, left: 34 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    const maxVal = Math.max(4, ...stats.map((s) => s.total));

    ctx.font = "11px Inter, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";

    for (let i = 0; i <= 4; i++) {
      const val = Math.round((maxVal / 4) * i);
      const y = pad.top + plotH - (i / 4) * plotH;
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + plotW, y);
      ctx.stroke();

      ctx.fillStyle = "#64748b";
      ctx.fillText(String(val), pad.left - 8, y);
    }

    const groupWidth = plotW / stats.length;
    const barW = Math.min(18, Math.max(7, (groupWidth - 18) / 3));
    const gap = 3;
    state.deptHitboxes = [];

    stats.forEach((item, idx) => {
      const cx = pad.left + idx * groupWidth + groupWidth / 2;
      const startX = cx - (barW * 3 + gap * 2) / 2;

      const vals = [
        { val: item.total, color: "#2563eb" },
        { val: item.resolved, color: "#0d9488" },
        { val: item.repeat, color: "#ef4444" }
      ];

      if (state.filters.department === item.dept) {
        ctx.fillStyle = "rgba(37, 99, 235, 0.08)";
        ctx.fillRect(pad.left + idx * groupWidth + 3, pad.top, groupWidth - 6, plotH);
      }

      vals.forEach((bar, bIdx) => {
        const barH = (bar.val / maxVal) * plotH;
        const bx = startX + bIdx * (barW + gap);
        const by = pad.top + plotH - barH;
        ctx.fillStyle = bar.color;
        drawRoundedBar(ctx, bx, by, barW, barH, 4);
      });

      ctx.fillStyle = state.filters.department === item.dept ? "#1d4ed8" : "#475569";
      ctx.font = state.filters.department === item.dept ? "bold 11px Inter, sans-serif" : "11px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(item.shortLabel, cx, pad.top + plotH + 10);

      state.deptHitboxes.push({
        x: pad.left + idx * groupWidth,
        y: pad.top,
        w: groupWidth,
        h: plotH + 30,
        cx,
        item
      });
    });

    dom.deptSummaryList.innerHTML =
      scoped.length === 0
        ? '<div class="mini-stat-box"><strong>No Demo Complaints</strong><span>Register a complaint to populate department metrics.</span></div>'
        : stats
            .map((s) => {
              const rate = s.total ? Math.round((s.resolved / s.total) * 100) : 0;
              return `
                <div class="mini-stat-box">
                  <strong>${escapeHtml(s.dept)}</strong>
                  <span>${s.total} total · ${rate}% resolved · ${s.repeat} repeat</span>
                </div>
              `;
            })
            .join("");
  }

  // Draws Top 10 MP Districts comparison OR Selected District's Category breakdown
  function drawComparisonChart(scoped) {
    if (dom.districtChartCard.classList.contains("hidden")) return;

    const isAllMP = state.filters.district === "all";
    let bars = [];

    if (isAllMP) {
      const allStats = computeAllDistrictStats();
      bars = allStats
        .filter((d) => d.total > 0)
        .sort((a, b) => b.total - a.total || b.repeat - a.repeat)
        .slice(0, 8)
        .map((d) => ({
          key: d.name,
          kind: "district",
          label: formatDistrictLabel(d.name, state.districtDisplayLang === "hi" ? "hi" : "en"),
          fullLabel: formatDistrictLabel(d.name),
          total: d.total,
          repeat: d.repeat,
          resolved: d.resolved
        }));
    } else {
      const catNames = Array.from(new Set(scoped.map((c) => c.category)));
      bars = catNames.slice(0, 8).map((cat) => {
        const list = scoped.filter((c) => c.category === cat);
        return {
          key: cat,
          kind: "category",
          label: cat.length > 18 ? `${cat.slice(0, 16)}..` : cat,
          fullLabel: cat,
          total: list.length,
          repeat: list.filter((c) => c.isRepeat).length,
          resolved: list.filter((c) => c.status === "Resolved").length
        };
      });
    }

    const { ctx, width, height } = setupHiDPICanvas(dom.districtChartCanvas);
    ctx.clearRect(0, 0, width, height);
    state.districtHitboxes = [];

    if (bars.length === 0) {
      ctx.fillStyle = "#64748b";
      ctx.font = "13px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("No demo complaints recorded for this district yet.", width / 2, height / 2);
    } else {
      const pad = { top: 12, right: 32, bottom: 26, left: 130 };
      const plotW = Math.max(90, width - pad.left - pad.right);
      const plotH = height - pad.top - pad.bottom;
      const maxVal = Math.max(3, ...bars.map((b) => b.total));
      const rowH = plotH / bars.length;
      const barH = Math.min(20, rowH * 0.56);

      ctx.font = "11px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      for (let i = 0; i <= 4; i++) {
        const val = Math.round((maxVal / 4) * i);
        const x = pad.left + (i / 4) * plotW;
        ctx.strokeStyle = "#e2e8f0";
        ctx.beginPath();
        ctx.moveTo(x, pad.top);
        ctx.lineTo(x, pad.top + plotH);
        ctx.stroke();

        ctx.fillStyle = "#64748b";
        ctx.fillText(String(val), x, pad.top + plotH + 6);
      }

      bars.forEach((item, idx) => {
        const cy = pad.top + idx * rowH + rowH / 2;
        const y = cy - barH / 2;

        ctx.fillStyle = "#334155";
        ctx.font = "11.5px Inter, sans-serif";
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillText(item.label, pad.left - 10, cy);

        const totalW = (item.total / maxVal) * plotW;
        ctx.fillStyle = "#0f294a";
        if (totalW > 0) {
          ctx.beginPath();
          ctx.roundRect ? ctx.roundRect(pad.left, y, totalW, barH, 5) : ctx.rect(pad.left, y, totalW, barH);
          ctx.fill();
        }

        const repeatW = (item.repeat / maxVal) * plotW;
        ctx.fillStyle = "#f59e0b";
        if (repeatW > 0) {
          ctx.beginPath();
          ctx.roundRect ? ctx.roundRect(pad.left, y, repeatW, barH, 5) : ctx.rect(pad.left, y, repeatW, barH);
          ctx.fill();
        }

        ctx.fillStyle = "#475569";
        ctx.font = "600 11px Inter, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(String(item.total), pad.left + totalW + 7, cy);

        state.districtHitboxes.push({
          x: pad.left,
          y: pad.top + idx * rowH,
          w: plotW + 24,
          h: rowH,
          cy,
          item
        });
      });
    }

    // Subpanel: Top 10 Recurring Districts (MP mode) OR Categories in District (District mode)
    if (isAllMP) {
      const top10 = computeAllDistrictStats()
        .filter((d) => d.repeat > 0)
        .sort((a, b) => b.repeat - a.repeat || b.repeatScore - a.repeatScore || b.total - a.total)
        .slice(0, 10);

      dom.top10RecurringGrid.innerHTML = top10
        .map((d, idx) => {
          const share = d.total ? Math.round((d.repeat / d.total) * 100) : 0;
          return `
            <button class="district-pill-card" data-district-pick="${escapeHtml(d.name)}" type="button">
              <div class="district-pill-top">
                <span>#${idx + 1} ${escapeHtml(formatDistrictLabel(d.name))}</span>
                <span class="badge badge-high">${d.repeat} repeat</span>
              </div>
              <div class="district-pill-sub">${d.total} total · ${share}% repeat · ${escapeHtml(d.topDepartment)}</div>
            </button>
          `;
        })
        .join("");
    } else {
      dom.top10RecurringGrid.innerHTML =
        bars.length === 0
          ? '<div class="mini-stat-box"><strong>No Categories Recorded</strong><span>This district has 0 demo complaints so far.</span></div>'
          : bars
              .map(
                (cat) => `
                <button class="district-pill-card" data-category-pick="${escapeHtml(cat.key)}" type="button">
                  <div class="district-pill-top">
                    <span>${escapeHtml(cat.fullLabel)}</span>
                    <span class="badge ${cat.repeat > 0 ? "badge-medium" : "badge-resolved"}">${cat.total} cases</span>
                  </div>
                  <div class="district-pill-sub">${cat.repeat} repeat · ${cat.resolved} resolved</div>
                </button>
              `
              )
              .join("");
    }
  }

  /* ------------------------------------------------------------------------
     8. Advanced District-Wise Root Cause & Intervention Analytics
     ------------------------------------------------------------------------ */
  const NEUTRAL_HYPOTHESIS_MAP = {
    "Water Supply": {
      hypothesis:
        "Possible aging valve seals, air-lock pockets, or pressure drop along tail-end distribution pipelines during peak morning draw.",
      action:
        "Conduct zonal pressure audit, inspect high-leakage sluice joints, and install pressure telemetry at tail-end junctions."
    },
    "Roads & Transport": {
      hypothesis:
        "Possible sub-base moisture accumulation, shoulder drainage blockage, or cold-mix patch fatigue under heavy freight axle loads.",
      action:
        "Clear roadside stormwater outlets and schedule durable hot-mix resurfacing on recurring high-load junction segments."
    },
    "Electricity & Grid": {
      hypothesis:
        "Possible evening peak load imbalance across 11kV feeder phases or weathered line insulators causing recurring voltage dips.",
      action:
        "Rebalance transformer phase distribution, inspect insulator strings, and schedule thermal preventive checks before peak hours."
    },
    "Sanitation & Waste": {
      hypothesis:
        "Possible collection route scheduling overlap, reserve vehicle shortage, or silt buildup in high-density market sewer chambers.",
      action:
        "Deploy standby compactor coverage for peak market beats, enable GPS checkpoint verification, and schedule periodic desilting."
    },
    "Healthcare Services": {
      hypothesis:
        "Possible static inventory reorder thresholds, seasonal demand spikes, or shift-change handover lag in emergency dispatch.",
      action:
        "Configure automated min-max pharmacy buffer alerts and introduce 15-minute shift overlap protocols for emergency coordination."
    },
    "Public Works": {
      hypothesis:
        "Possible maintenance tender cycle lag causing minor civil hazards (drain slabs, roofs, walkways) to remain open across inspections.",
      action:
        "Establish rapid-repair zonal rate contracts for minor civic safety assets within a 72-hour turnaround target."
    },
    "Revenue & Land Records": {
      hypothesis:
        "Possible verification queue bottlenecks between portal steps or limited shared survey equipment scheduling across tehsil circles.",
      action:
        "Enable automated 15-day SLA milestone reminders and publish weekly pooled ETS survey schedules per circle."
    }
  };

  function computePriorityWithExplanation(totalReports, unresolvedCount, repeatThreads) {
    if (totalReports >= 15 || (unresolvedCount >= 2 && repeatThreads >= 2)) {
      return {
        priority: "Critical",
        explanation: `Critical Priority: ${totalReports} cumulative repeat reports across ${unresolvedCount} unresolved thread(s); high recurring public disruption risk (DEMO).`
      };
    }
    if (totalReports >= 7 || unresolvedCount >= 1) {
      return {
        priority: "High",
        explanation: `High Priority: ${totalReports} repeat reports with ${unresolvedCount} open case(s) requiring proactive preventive verification (DEMO).`
      };
    }
    if (totalReports >= 3) {
      return {
        priority: "Medium",
        explanation: `Medium Priority: ${totalReports} recurring filings detected; preventive scheduling advised before escalation (DEMO).`
      };
    }
    return {
      priority: "Low",
      explanation: `Low Priority: ${totalReports} isolated/low-volume signal; routine monitoring advised (DEMO).`
    };
  }

  function computeLocalRootCauseAnalytics(scoped) {
    const isAllMP = state.filters.district === "all";
    const clusterBuckets = new Map();

    scoped.forEach((item) => {
      const key = `${item.district}|||${item.department}|||${item.category}`;
      if (!clusterBuckets.has(key)) {
        clusterBuckets.set(key, {
          district: item.district,
          department: item.department,
          category: item.category,
          items: []
        });
      }
      clusterBuckets.get(key).items.push(item);
    });

    const clusters = [];
    clusterBuckets.forEach((bucket) => {
      const items = bucket.items;
      const repeatItems = items.filter((c) => c.isRepeat);
      if (repeatItems.length === 0 && items.length < 2 && scoped.length > 4) return;

      const cumulativeReports = items.reduce((sum, c) => sum + Number(c.repeatCount || 1), 0);
      const unresolved = items.filter((c) => c.status !== "Resolved");
      const actionId = `PA::${bucket.district}::${bucket.department}::${bucket.category}`.replace(/\s+/g, "_");
      const kb = NEUTRAL_HYPOTHESIS_MAP[bucket.department] || NEUTRAL_HYPOTHESIS_MAP["Public Works"];
      const prio = computePriorityWithExplanation(cumulativeReports, unresolved.length, repeatItems.length);
      const saved = state.preventiveActions[actionId] || {};

      const evidence = items
        .slice()
        .sort((a, b) => Number(b.repeatCount || 1) - Number(a.repeatCount || 1))
        .slice(0, 4)
        .map((c) => ({
          id: c.id,
          title: c.title,
          district: c.district,
          status: c.status,
          filed_date: c.filedDate,
          repeat_count: Number(c.repeatCount || 1)
        }));

      clusters.push({
        action_id: actionId,
        district: bucket.district,
        department: bucket.department,
        category: bucket.category,
        cluster_title: `${bucket.category} Cluster — ${formatDistrictLabel(bucket.district, "en")}`,
        complaint_count: items.length,
        repeat_threads: repeatItems.length,
        cumulative_reports: cumulativeReports,
        unresolved_count: unresolved.length,
        hypothesis: kb.hypothesis,
        verification_required: true,
        disclaimer: "Possible hypothesis only — human officer verification required.",
        supporting_evidence: evidence,
        recommended_action: kb.action,
        priority: prio.priority,
        priority_explanation: prio.explanation,
        action_status: saved.status || "Pending Review",
        officer_name: saved.officer_name || "",
        review_note: saved.review_note || "",
        reviewed_at: saved.reviewed_at || ""
      });
    });

    clusters.sort(
      (a, b) => b.cumulative_reports - a.cumulative_reports || b.unresolved_count - a.unresolved_count || b.complaint_count - a.complaint_count
    );
    const topClusters = clusters.slice(0, 12);

    // Affected departments & services
    const deptRollup = new Map();
    scoped.forEach((c) => {
      if (!deptRollup.has(c.department)) {
        deptRollup.set(c.department, { total: 0, repeat: 0, services: {} });
      }
      const d = deptRollup.get(c.department);
      d.total += 1;
      if (c.isRepeat) d.repeat += 1;
      d.services[c.category] = (d.services[c.category] || 0) + 1;
    });

    const affectedDepartments = Array.from(deptRollup.entries())
      .map(([dept, stats]) => {
        const topService = Object.entries(stats.services).sort((a, b) => b[1] - a[1])[0]?.[0] || "—";
        return { department: dept, total: stats.total, repeat: stats.repeat, top_service: topService };
      })
      .sort((a, b) => b.repeat - a.repeat || b.total - a.total);

    // Date-window complaint trends
    const buckets = [
      ["Nov 12–17", "2026-11-12", "2026-11-17"],
      ["Nov 18–22", "2026-11-18", "2026-11-22"],
      ["Nov 23–26", "2026-11-23", "2026-11-26"],
      ["Nov 27–30", "2026-11-27", "2026-11-30"]
    ];
    const trendSeries = buckets.map(([label, startD, endD]) => {
      const win = scoped.filter((c) => c.filedDate >= startD && c.filedDate <= endD);
      return {
        label,
        total: win.length,
        repeat: win.filter((c) => c.isRepeat).length,
        resolved: win.filter((c) => c.status === "Resolved").length
      };
    });

    // Before vs. After Intervention projection based on officer-reviewed actions
    const baseline = topClusters.reduce((s, cl) => s + cl.cumulative_reports, 0) || 10;
    const acceptedOrActive = topClusters.filter((cl) =>
      ["Accepted", "In Implementation", "Completed"].includes(cl.action_status)
    ).length;
    const completedCount = topClusters.filter((cl) => cl.action_status === "Completed").length;
    const reduction = Math.min(0.45, acceptedOrActive * 0.06 + completedCount * 0.08);

    const interventionTrend = [
      { stage: "Pre-Intervention", before_count: baseline, after_count: baseline },
      { stage: "Early Action (+15d)", before_count: baseline, after_count: Math.max(1, Math.round(baseline * (1 - reduction * 0.55))) },
      { stage: "Post-Intervention (+30d)", before_count: baseline, after_count: Math.max(1, Math.round(baseline * (1 - reduction))) }
    ];

    const statuses = ["Pending Review", "Accepted", "In Implementation", "Completed", "Rejected"];
    const actionStatusCounts = {};
    statuses.forEach((st) => {
      actionStatusCounts[st] = topClusters.filter((cl) => cl.action_status === st).length;
    });

    return {
      scope: isAllMP ? "All Madhya Pradesh (55 Districts)" : state.filters.district,
      is_demo_data: true,
      clusters: topClusters,
      affected_departments: affectedDepartments,
      trend_series: trendSeries,
      intervention_trend: interventionTrend,
      action_status_counts: actionStatusCounts
    };
  }

  function drawComplaintTrendChart(trendSeries) {
    if (!dom.rcTrendCanvas || dom.aiSection.classList.contains("hidden")) return;
    const { ctx, width, height } = setupHiDPICanvas(dom.rcTrendCanvas);
    ctx.clearRect(0, 0, width, height);

    const pad = { top: 16, right: 18, bottom: 32, left: 32 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    const maxVal = Math.max(4, ...trendSeries.map((d) => d.total));

    ctx.font = "11px Inter, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let i = 0; i <= 4; i++) {
      const val = Math.round((maxVal / 4) * i);
      const y = pad.top + plotH - (i / 4) * plotH;
      ctx.strokeStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + plotW, y);
      ctx.stroke();
      ctx.fillStyle = "#64748b";
      ctx.fillText(String(val), pad.left - 8, y);
    }

    const stepX = trendSeries.length > 1 ? plotW / (trendSeries.length - 1) : plotW / 2;
    const seriesList = [
      { key: "total", color: "#2563eb" },
      { key: "repeat", color: "#ef4444" },
      { key: "resolved", color: "#0d9488" }
    ];

    seriesList.forEach((s) => {
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      trendSeries.forEach((pt, idx) => {
        const x = trendSeries.length > 1 ? pad.left + idx * stepX : pad.left + plotW / 2;
        const y = pad.top + plotH - (pt[s.key] / maxVal) * plotH;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      trendSeries.forEach((pt, idx) => {
        const x = trendSeries.length > 1 ? pad.left + idx * stepX : pad.left + plotW / 2;
        const y = pad.top + plotH - (pt[s.key] / maxVal) * plotH;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      });
    });

    ctx.fillStyle = "#475569";
    ctx.font = "11px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    trendSeries.forEach((pt, idx) => {
      const x = trendSeries.length > 1 ? pad.left + idx * stepX : pad.left + plotW / 2;
      ctx.fillText(pt.label, x, pad.top + plotH + 9);
    });
  }

  function drawInterventionTrendChart(interventionTrend) {
    if (!dom.interventionTrendCanvas || dom.aiSection.classList.contains("hidden")) return;
    const { ctx, width, height } = setupHiDPICanvas(dom.interventionTrendCanvas);
    ctx.clearRect(0, 0, width, height);

    const pad = { top: 18, right: 18, bottom: 34, left: 36 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    const maxVal = Math.max(5, ...interventionTrend.map((d) => Math.max(d.before_count, d.after_count)));

    ctx.font = "11px Inter, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let i = 0; i <= 4; i++) {
      const val = Math.round((maxVal / 4) * i);
      const y = pad.top + plotH - (i / 4) * plotH;
      ctx.strokeStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + plotW, y);
      ctx.stroke();
      ctx.fillStyle = "#64748b";
      ctx.fillText(String(val), pad.left - 8, y);
    }

    const groupW = plotW / interventionTrend.length;
    const barW = Math.min(26, Math.max(12, (groupW - 24) / 2));
    const gap = 6;

    interventionTrend.forEach((pt, idx) => {
      const cx = pad.left + idx * groupW + groupW / 2;
      const startX = cx - (barW * 2 + gap) / 2;

      const beforeH = (pt.before_count / maxVal) * plotH;
      ctx.fillStyle = "#0f294a";
      drawRoundedBar(ctx, startX, pad.top + plotH - beforeH, barW, beforeH, 4);

      const afterH = (pt.after_count / maxVal) * plotH;
      ctx.fillStyle = "#0d9488";
      drawRoundedBar(ctx, startX + barW + gap, pad.top + plotH - afterH, barW, afterH, 4);

      ctx.fillStyle = "#334155";
      ctx.font = "600 10.5px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(String(pt.before_count), startX + barW / 2, pad.top + plotH - beforeH - 2);
      ctx.fillText(String(pt.after_count), startX + barW + gap + barW / 2, pad.top + plotH - afterH - 2);

      ctx.fillStyle = "#475569";
      ctx.font = "11px Inter, sans-serif";
      ctx.textBaseline = "top";
      ctx.fillText(pt.stage, cx, pad.top + plotH + 9);
    });
  }

  function actionStatusBadgeClass(status) {
    if (status === "Completed") return "badge-resolved";
    if (status === "Accepted" || status === "In Implementation") return "badge-progress";
    if (status === "Rejected") return "badge-high";
    return "badge-medium";
  }

  function priorityClass(priority) {
    if (priority === "Critical" || priority === "High") return "badge-high";
    if (priority === "Medium") return "badge-medium";
    return "badge-low";
  }

  function renderAISection(scoped) {
    const data = computeLocalRootCauseAnalytics(scoped);
    state.activeRootCauseData = data;

    drawComplaintTrendChart(data.trend_series);
    drawInterventionTrendChart(data.intervention_trend);

    dom.rcAffectedDeptsChips.innerHTML =
      data.affected_departments.length === 0
        ? '<span class="affected-chip">No affected departments in empty scope</span>'
        : data.affected_departments
            .slice(0, 5)
            .map(
              (d) =>
                `<span class="affected-chip"><strong>${escapeHtml(d.department)}:</strong> ${d.total} total (${d.repeat} repeat) · Top: ${escapeHtml(d.top_service)}</span>`
            )
            .join("");

    dom.actionStatusTracker.innerHTML = Object.entries(data.action_status_counts)
      .map(
        ([st, cnt]) =>
          `<span class="badge ${actionStatusBadgeClass(st)}">${escapeHtml(st)}: ${cnt}</span>`
      )
      .join("");

    // 1. Recurring Complaint Clusters
    dom.aiInsightsList.innerHTML =
      data.clusters.length === 0
        ? '<div class="empty-state"><p>No recurring complaint clusters detected in this scope.</p></div>'
        : data.clusters
            .map(
              (cl) => `
              <div class="intel-item">
                <div class="intel-top">
                  <h4 class="intel-title">${escapeHtml(cl.cluster_title)}</h4>
                  <span class="badge ${cl.repeat_threads > 0 ? "badge-high" : "badge-progress"}">${cl.cumulative_reports} reports</span>
                </div>
                <p class="intel-desc">
                  Service: <strong>${escapeHtml(cl.department)}</strong> (${escapeHtml(cl.category)}) ·
                  ${cl.complaint_count} thread(s), ${cl.unresolved_count} unresolved.
                </p>
                <div class="intel-meta">
                  <span>District: ${escapeHtml(formatDistrictLabel(cl.district))}</span>
                  <span>DEMO Cluster</span>
                </div>
              </div>
            `
            )
            .join("");

    // 2. Possible Root Cause Hypotheses + Supporting Evidence
    dom.rootCausesList.innerHTML =
      data.clusters.length === 0
        ? '<div class="empty-state"><p>Awaiting complaint evidence to form root cause hypotheses.</p></div>'
        : data.clusters
            .map((cl) => {
              const evHtml = cl.supporting_evidence
                .map(
                  (ev) =>
                    `<button class="evidence-id-btn" data-evidence-id="${escapeHtml(ev.id)}" type="button" title="${escapeHtml(ev.title)}">${escapeHtml(ev.id)} (×${ev.repeat_count})</button>`
                )
                .join("");
              return `
                <div class="intel-item">
                  <div class="intel-top">
                    <h4 class="intel-title">${escapeHtml(cl.department)} — ${escapeHtml(cl.category)}</h4>
                    <span class="badge badge-medium">Hypothesis · Unverified</span>
                  </div>
                  <p class="intel-desc">${escapeHtml(cl.hypothesis)}</p>
                  <div class="evidence-box">
                    <span class="evidence-label">Supporting Complaint Evidence (${escapeHtml(formatDistrictLabel(cl.district, "en"))})</span>
                    <div class="evidence-list">${evHtml}</div>
                  </div>
                  <div class="intel-meta">
                    <span>${escapeHtml(cl.disclaimer)}</span>
                  </div>
                </div>
              `;
            })
            .join("");

    // 3. Preventive Recommendations + Officer Review Controls
    dom.recommendationsList.innerHTML =
      data.clusters.length === 0
        ? '<div class="empty-state"><p>No preventive recommendations pending for this scope.</p></div>'
        : data.clusters
            .map((cl) => {
              const reviewMeta = cl.officer_name
                ? `Reviewed by ${escapeHtml(cl.officer_name)}${cl.review_note ? ` — "${escapeHtml(cl.review_note)}"` : ""}`
                : "Awaiting authorized officer verification";
              return `
                <div class="intel-item">
                  <div class="intel-top">
                    <h4 class="intel-title">${escapeHtml(cl.cluster_title)}</h4>
                    <span class="badge ${priorityClass(cl.priority)}">${escapeHtml(cl.priority)}</span>
                  </div>
                  <p class="intel-desc">${escapeHtml(cl.recommended_action)}</p>
                  <div class="priority-explanation">${escapeHtml(cl.priority_explanation)}</div>
                  <div class="intel-meta">
                    <span class="badge ${actionStatusBadgeClass(cl.action_status)}">Status: ${escapeHtml(cl.action_status)}</span>
                    <span>${reviewMeta}</span>
                  </div>
                  <div class="officer-review-bar">
                    <input
                      class="officer-note-input"
                      type="text"
                      maxlength="200"
                      data-note-for="${escapeHtml(cl.action_id)}"
                      value="${escapeHtml(cl.review_note || "")}"
                      placeholder="Optional officer verification note..."
                    />
                    <div class="officer-action-buttons">
                      <button class="btn btn-sm btn-primary" data-review-action="Accepted" data-action-id="${escapeHtml(cl.action_id)}" data-action-dist="${escapeHtml(cl.district)}" data-action-dept="${escapeHtml(cl.department)}" data-action-cat="${escapeHtml(cl.category)}" type="button">Accept</button>
                      <button class="btn btn-sm btn-outline" data-review-action="In Implementation" data-action-id="${escapeHtml(cl.action_id)}" data-action-dist="${escapeHtml(cl.district)}" data-action-dept="${escapeHtml(cl.department)}" data-action-cat="${escapeHtml(cl.category)}" type="button">Implement</button>
                      <button class="btn btn-sm btn-outline" data-review-action="Completed" data-action-id="${escapeHtml(cl.action_id)}" data-action-dist="${escapeHtml(cl.district)}" data-action-dept="${escapeHtml(cl.department)}" data-action-cat="${escapeHtml(cl.category)}" type="button">Complete</button>
                      <button class="btn btn-sm btn-ghost" data-review-action="Rejected" data-action-id="${escapeHtml(cl.action_id)}" data-action-dist="${escapeHtml(cl.district)}" data-action-dept="${escapeHtml(cl.department)}" data-action-cat="${escapeHtml(cl.category)}" type="button">Reject</button>
                    </div>
                  </div>
                </div>
              `;
            })
            .join("");
  }

  async function submitOfficerActionReview(actionId, newStatus, district, department, category, reviewNote) {
    const officerName = (dom.officerReviewerName?.value || "").trim() || "Authorized District Officer (Demo)";
    const nowIso = new Date().toISOString();

    state.preventiveActions[actionId] = {
      status: newStatus,
      officer_name: officerName,
      review_note: reviewNote,
      reviewed_at: nowIso
    };
    savePreventiveActions();

    if (state.backendConnected) {
      try {
        await apiRequest(`/preventive-actions/${encodeURIComponent(actionId)}/review`, {
          method: "PATCH",
          body: JSON.stringify({
            status: newStatus,
            officer_name: officerName,
            review_note: reviewNote,
            district,
            department,
            category
          })
        });
      } catch (_err) {
        // Keep localStorage state if backend is unreachable
      }
    }

    state.notifications.unshift({
      id: `NOTIF-${Date.now()}`,
      title: `Officer Review (${newStatus}): ${department}`,
      body: `${officerName} marked "${category}" in ${formatDistrictLabel(district, "en")} as ${newStatus} (DEMO).`,
      severity: newStatus === "Rejected" ? "warning" : "info",
      time: "Just now",
      read: false,
      filterDept: department,
      filterDistrict: district
    });

    renderAISection(getDistrictScopedComplaints());
    renderNotifications();
    showToast(`Marked preventive action as "${newStatus}" (${officerName}).`);
  }

  /* ------------------------------------------------------------------------
     9. Complaints Table & Notifications
     ------------------------------------------------------------------------ */
  function statusBadgeClass(status) {
    switch (status) {
      case "Resolved":
        return "badge-resolved";
      case "Pending":
        return "badge-pending";
      case "In Progress":
        return "badge-progress";
      case "Escalated":
        return "badge-escalated";
      default:
        return "badge-low";
    }
  }

  function priorityBadgeClass(priority) {
    if (priority === "High") return "badge-high";
    if (priority === "Medium") return "badge-medium";
    return "badge-low";
  }

  function statusSelectClass(status) {
    switch (status) {
      case "Resolved":
        return "status-resolved";
      case "Pending":
        return "status-pending";
      case "In Progress":
        return "status-progress";
      case "Escalated":
        return "status-escalated";
      default:
        return "status-pending";
    }
  }

  async function updateComplaintStatus(id, newStatus, closeModal = false) {
    const record = state.complaints.find((c) => c.id === id);
    if (!record) return;
    if (record.status === newStatus) {
      if (closeModal) closeComplaintDetail();
      return;
    }

    const oldStatus = record.status;

    if (state.backendConnected) {
      try {
        const updated = await apiRequest(`/complaints/${encodeURIComponent(id)}/status`, {
          method: "PATCH",
          body: JSON.stringify({
            status: newStatus,
            action_note: `Updated via Nivaran AI dashboard from ${oldStatus} to ${newStatus} (DEMO).`
          })
        });
        const mapped = mapApiComplaint(updated);
        const idx = state.complaints.findIndex((c) => c.id === id);
        if (idx !== -1) state.complaints[idx] = mapped;
      } catch (err) {
        if (err && err.status) {
          showToast(`Backend error: ${err.message}`);
          renderDashboard();
          return;
        }
        updateBackendBadge(false);
        record.status = newStatus;
      }
    } else {
      record.status = newStatus;
    }

    saveComplaintsToStorage();

    state.notifications.unshift({
      id: `NOTIF-${Date.now()}`,
      title: `Status Updated: ${record.id}`,
      body: `${formatDistrictLabel(record.district, "en")} · ${record.department} changed from ${oldStatus} to ${newStatus} (DEMO).`,
      severity: newStatus === "Escalated" ? "critical" : "info",
      time: "Just now",
      read: false,
      filterDept: record.department,
      filterDistrict: record.district
    });

    if (closeModal) closeComplaintDetail();
    renderDashboard();
    showToast(`Updated ${record.id} status to "${newStatus}".`);
  }

  function renderPagination(totalCount, totalPages, startIdx, endIdx) {
    if (totalCount === 0) {
      dom.tablePaginationBar.classList.add("hidden");
      return;
    }

    dom.tablePaginationBar.classList.remove("hidden");
    dom.paginationInfo.textContent = `Showing ${startIdx + 1}–${endIdx} of ${totalCount} complaints`;

    if (totalPages <= 1) {
      dom.paginationControls.innerHTML = "";
      return;
    }

    const buttons = [];
    buttons.push(
      `<button class="page-btn" data-page="${state.currentPage - 1}" ${state.currentPage === 1 ? "disabled" : ""} type="button">&laquo; Prev</button>`
    );

    const maxButtons = 5;
    let startPage = Math.max(1, state.currentPage - 2);
    let endPage = Math.min(totalPages, startPage + maxButtons - 1);
    if (endPage - startPage + 1 < maxButtons) {
      startPage = Math.max(1, endPage - maxButtons + 1);
    }

    for (let p = startPage; p <= endPage; p += 1) {
      buttons.push(
        `<button class="page-btn ${p === state.currentPage ? "active" : ""}" data-page="${p}" type="button">${p}</button>`
      );
    }

    buttons.push(
      `<button class="page-btn" data-page="${state.currentPage + 1}" ${state.currentPage === totalPages ? "disabled" : ""} type="button">Next &raquo;</button>`
    );

    dom.paginationControls.innerHTML = buttons.join("");
  }

  function renderComplaintsTable(filtered) {
    dom.tableCountBadge.textContent = `${filtered.length} ${filtered.length === 1 ? "record" : "records"}`;

    if (filtered.length === 0) {
      dom.complaintsTableBody.innerHTML = "";
      dom.tableEmptyState.classList.remove("hidden");
      dom.tablePaginationBar.classList.add("hidden");
      return;
    }

    const isAll = state.pageSize === "all";
    const size = isAll ? filtered.length : Number(state.pageSize) || 10;
    const totalPages = Math.max(1, Math.ceil(filtered.length / size));
    if (state.currentPage > totalPages) state.currentPage = totalPages;
    if (state.currentPage < 1) state.currentPage = 1;

    const startIdx = isAll ? 0 : (state.currentPage - 1) * size;
    const endIdx = Math.min(filtered.length, startIdx + size);
    const pageRows = filtered.slice(startIdx, endIdx);

    dom.tableEmptyState.classList.add("hidden");
    dom.complaintsTableBody.innerHTML = pageRows
      .map((item) => {
        const statuses = ["Pending", "In Progress", "Escalated", "Resolved"];
        const statusOptions = statuses
          .map(
            (st) =>
              `<option value="${st}" ${item.status === st ? "selected" : ""}>${st}</option>`
          )
          .join("");

        return `
        <tr class="${item.isRepeat ? "row-repeat" : ""}">
          <td class="complaint-id-cell">${escapeHtml(item.id)}</td>
          <td>
            <div class="complaint-summary-title">${escapeHtml(item.title)}</div>
            <div class="complaint-summary-tags">
              <span>${escapeHtml(item.category)}</span>
              <span>· ${escapeHtml(item.citizenAlias)}</span>
              ${item.maskedContact ? `<span>· ${escapeHtml(item.maskedContact)}</span>` : ""}
              ${
                item.isRepeat
                  ? `<span class="badge badge-repeat">Repeat ×${item.repeatCount}</span>`
                  : `<span class="badge badge-low">First Report</span>`
              }
            </div>
          </td>
          <td>${escapeHtml(item.department)}</td>
          <td>${escapeHtml(formatDistrictLabel(item.district))}</td>
          <td><span class="badge badge-lang">${escapeHtml(item.language)}</span></td>
          <td>
            <select
              class="inline-status-select ${statusSelectClass(item.status)}"
              data-inline-status-id="${escapeHtml(item.id)}"
              aria-label="Update status for ${escapeHtml(item.id)}"
            >
              ${statusOptions}
            </select>
          </td>
          <td><span class="badge ${priorityBadgeClass(item.priority)}">${escapeHtml(item.priority)}</span></td>
          <td>${escapeHtml(item.filedDate)}</td>
          <td>
            <button class="btn btn-outline btn-sm" data-inspect-id="${escapeHtml(item.id)}" type="button">
              Inspect
            </button>
          </td>
        </tr>
      `;
      })
      .join("");

    renderPagination(filtered.length, totalPages, startIdx, endIdx);
  }

  function renderNotifications() {
    const unreadCount = state.notifications.filter((n) => !n.read).length;
    dom.navNotifBadge.textContent = unreadCount;
    dom.topbarNotifBadge.textContent = unreadCount;
    dom.navNotifBadge.classList.toggle("hidden", unreadCount === 0);
    dom.topbarNotifBadge.classList.toggle("hidden", unreadCount === 0);
    dom.notifUnreadBadge.textContent = `${unreadCount} unread`;

    const visibleNotifs = state.notifications.filter((n) => {
      if (state.notifFilter === "unread") return !n.read;
      if (state.notifFilter === "critical") return n.severity === "critical";
      return true;
    });

    if (visibleNotifs.length === 0) {
      dom.notificationsList.innerHTML = '<div class="empty-state"><p>No notifications in this filter.</p></div>';
      return;
    }

    dom.notificationsList.innerHTML = visibleNotifs
      .map((n) => {
        const sevClass =
          n.severity === "critical" ? "badge-high" : n.severity === "warning" ? "badge-medium" : "badge-progress";
        const sevLabel = n.severity === "critical" ? "Critical" : n.severity === "warning" ? "Advisory" : "AI Sync";
        return `
          <div class="notif-item ${n.read ? "" : "unread"}">
            <div class="notif-item-top">
              <span class="notif-item-title">${escapeHtml(n.title)}</span>
              <span class="badge ${sevClass}">${sevLabel}</span>
            </div>
            <p class="notif-item-body">${escapeHtml(n.body)}</p>
            <div class="notif-item-footer">
              <span>${escapeHtml(n.time)}</span>
              <div>
                ${
                  n.filterDept !== "all" || n.filterDistrict !== "all"
                    ? `<button class="btn btn-ghost btn-sm" data-notif-jump="${escapeHtml(n.id)}" type="button">Filter District</button>`
                    : ""
                }
                ${
                  !n.read
                    ? `<button class="btn btn-ghost btn-sm" data-notif-read="${escapeHtml(n.id)}" type="button">Mark Read</button>`
                    : `<span>Read</span>`
                }
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  /* ------------------------------------------------------------------------
     10. Master Render Pipeline
     ------------------------------------------------------------------------ */
  function renderDashboard() {
    const districtScoped = getDistrictScopedComplaints();
    const baseScoped = getBaseScopedComplaints();
    const filtered = getFilteredComplaints();

    renderScopeHeaders();
    renderKPIs(baseScoped);
    renderFilterSummary(filtered.length);
    renderCharts(baseScoped);
    renderAll55DistrictsMatrix();
    renderAISection(districtScoped);
    renderComplaintsTable(filtered);
    renderNotifications();
    renderFilterDistrictOptions(dom.filterDistrictSearch.value);
    renderRegDistrictOptions(dom.regDistrictSearch.value);
  }

  /* ------------------------------------------------------------------------
     11. Inspection Modal, Bilingual AI Analysis & Form Validation
     ------------------------------------------------------------------------ */
  const LOCAL_AI_PROFILES = {
    "Water Supply": {
      terms: ["water", "pipeline", "pressure", "leak", "leakage", "borewell", "handpump", "turbidity", "valve", "पानी", "पेयजल", "जल", "पाइपलाइन", "लीकेज", "दबाव", "हैंडपंप", "बोरवेल"],
      categories: {
        "Pipeline & Supply": ["pipeline", "pressure", "supply", "पाइपलाइन", "दबाव", "आपूर्ति", "पेयजल"],
        "Water Quality": ["quality", "turbidity", "chlorine", "odor", "गुणवत्ता", "गंदा"],
        "Leakage Control": ["leak", "leakage", "valve", "joint", "लीकेज", "रिसाव", "वाल्व"],
        "Handpump & Borewell": ["handpump", "borewell", "cylinder", "हैंडपंप", "बोरवेल"]
      }
    },
    "Roads & Transport": {
      terms: ["road", "pothole", "traffic", "signal", "junction", "bypass", "highway", "culvert", "सड़क", "गड्ढे", "यातायात", "सिग्नल", "जाम", "बाईपास", "धंसने"],
      categories: {
        "Road Surface Damage": ["pothole", "surface", "rutting", "गड्ढे", "सड़क", "धंसने"],
        "Signal Maintenance": ["signal", "traffic", "timer", "सिग्नल", "यातायात"],
        "Road Safety": ["safety", "marking", "breaker", "सुरक्षा"],
        "Rural Connectivity": ["rural", "panchayat", "culvert", "ग्रामीण"]
      }
    },
    "Electricity & Grid": {
      terms: ["electricity", "power", "voltage", "fluctuation", "transformer", "feeder", "tripping", "outage", "streetlight", "11kv", "बिजली", "विद्युत", "कटौती", "वोल्टेज", "ट्रांसफार्मर", "फीडर", "स्ट्रीटलाइट"],
      categories: {
        "Feeder Load": ["voltage", "fluctuation", "load", "वोल्टेज", "फीडर"],
        "Grid Reliability": ["outage", "tripping", "power", "कटौती", "बिजली"],
        "Public Lighting": ["streetlight", "led", "dark", "स्ट्रीटलाइट"],
        "Transformer Fault": ["transformer", "11kv", "ट्रांसफार्मर"]
      }
    },
    "Sanitation & Waste": {
      terms: ["garbage", "waste", "bin", "compactor", "sewer", "sewage", "drain", "cleaning", "overflow", "dumping", "कचरा", "स्वच्छता", "सीवर", "नाली", "नाले", "गंदगी", "डस्टबिन", "ओवरफ्लो", "सफाई"],
      categories: {
        "Solid Waste Pickup": ["garbage", "waste", "bin", "pickup", "कचरा", "उठाव", "डस्टबिन"],
        "Sewer Maintenance": ["sewer", "sewage", "chamber", "overflow", "सीवर", "चैंबर", "ओवरफ्लो"],
        "Drain Cleaning": ["drain", "silted", "desilting", "नाली", "नाले", "सफाई"],
        "Waste Compliance": ["dumping", "burning", "डंपिंग", "गंदगी"]
      }
    },
    "Healthcare Services": {
      terms: ["hospital", "clinic", "medicine", "pharmacy", "stockout", "ambulance", "emergency", "lab", "diagnostic", "opd", "अस्पताल", "स्वास्थ्य", "दवा", "एंबुलेंस", "जननी", "लैब", "रिपोर्ट"],
      categories: {
        "Pharmacy Inventory": ["medicine", "pharmacy", "stockout", "दवा"],
        "Emergency Response": ["ambulance", "emergency", "एंबुलेंस", "जननी"],
        "Clinic Operations": ["clinic", "opd", "queue", "क्लीनिक"],
        "Diagnostic Services": ["lab", "diagnostic", "report", "लैब", "रिपोर्ट"]
      }
    },
    "Public Works": {
      terms: ["slab", "cover", "footpath", "paving", "tiles", "building", "roof", "school", "repair", "नाला", "स्लैब", "फुटपाथ", "विद्यालय", "भवन", "छत", "मरम्मत"],
      categories: {
        "Drainage Safety": ["slab", "cover", "स्लैब", "नाला"],
        "Civic Infrastructure": ["building", "hall", "भवन"],
        "Pedestrian Paths": ["footpath", "tiles", "paver", "फुटपाथ"],
        "School & Building Repair": ["school", "roof", "विद्यालय", "छत"]
      }
    },
    "Revenue & Land Records": {
      terms: ["land", "mutation", "khasra", "certificate", "boundary", "demarcation", "tehsil", "portal", "राजस्व", "खसरा", "नामांतरण", "सीमांकन", "प्रमाण", "तहसील"],
      categories: {
        "Land Mutation Delay": ["mutation", "नामांतरण"],
        "Khasra Correction": ["khasra", "खसरा", "अभिलेख"],
        "Certificate Issuance": ["certificate", "प्रमाण", "पत्र"],
        "Boundary Demarcation": ["boundary", "demarcation", "सीमांकन"]
      }
    }
  };

  function localDemoFallbackAnalysis(text, district = null, excludeId = null) {
    const cleaned = text.trim();
    const hasHi = /[\u0900-\u097F]/.test(cleaned);
    const hasEn = /[A-Za-z]/.test(cleaned);
    const detectedLang = hasHi && hasEn ? "Hindi + English (Mixed)" : hasHi ? "Hindi" : "English";

    const stop = new Set(["the", "and", "for", "with", "from", "this", "that", "in", "on", "of", "to", "is", "are", "demo", "data", "में", "के", "का", "की", "से", "को", "पर", "है", "हैं", "और", "यह", "समस्या", "शिकायत"]);
    const tokens = (cleaned.toLowerCase().match(/[\u0900-\u097F]+|[a-z0-9]+/g) || []).filter(
      (t) => t.length >= 2 && !stop.has(t)
    );
    const tokenSet = new Set(tokens);
    const keywords = Array.from(tokenSet).slice(0, 6);

    const candidates = Object.entries(LOCAL_AI_PROFILES).map(([dept, prof]) => {
      const matched = prof.terms.filter((t) => tokenSet.has(t) || cleaned.toLowerCase().includes(t));
      const conf = Number(Math.min(0.92, matched.length * 0.24).toFixed(2));
      return { department: dept, confidence: conf, matched_terms: matched.slice(0, 5) };
    });
    candidates.sort((a, b) => b.confidence - a.confidence);
    const top = candidates[0];
    const second = candidates[1] || { confidence: 0 };

    const catMap = LOCAL_AI_PROFILES[top.department].categories;
    let bestCat = Object.keys(catMap)[0];
    let bestCatHits = [];
    Object.entries(catMap).forEach(([cat, terms]) => {
      const hits = terms.filter((t) => tokenSet.has(t) || cleaned.toLowerCase().includes(t));
      if (hits.length > bestCatHits.length) {
        bestCatHits = hits;
        bestCat = cat;
      }
    });

    const similar = state.complaints
      .filter((c) => !(excludeId && c.id === excludeId))
      .map((c) => {
        const docTokens = new Set(
          (`${c.title} ${c.description}`.toLowerCase().match(/[\u0900-\u097F]+|[a-z0-9]+/g) || []).filter(
            (t) => t.length >= 2 && !stop.has(t)
          )
        );
        const overlap = keywords.filter((k) => docTokens.has(k));
        const denom = Math.sqrt((tokenSet.size || 1) * (docTokens.size || 1));
        const score = Number(Math.min(1, overlap.length / denom).toFixed(3));
        return {
          id: c.id,
          title: c.title,
          district: c.district,
          department: c.department,
          category: c.category,
          status: c.status,
          similarity_score: score,
          same_district: Boolean(district && district !== "all" && c.district === district),
          overlapping_keywords: overlap
        };
      })
      .filter((s) => s.similarity_score >= 0.14 || s.overlapping_keywords.length >= 2)
      .sort((a, b) => b.similarity_score - a.similarity_score)
      .slice(0, 3);

    const lowConf = top.confidence < 0.55 || (top.confidence - second.confidence < 0.08 && second.confidence > 0.2);
    const leadSentence = cleaned.replace(/^DEMO\s*DATA\s*:?\s*/i, "").split(/[।\.\n]+/)[0].trim();
    const shortLead = leadSentence.length > 105 ? `${leadSentence.slice(0, 102)}...` : leadSentence;

    return {
      detected_language: detectedLang,
      suggested_department: top.department,
      department_confidence: top.confidence,
      suggested_category: bestCat,
      category_confidence: Number(Math.min(0.9, Math.max(0.32, top.confidence * 0.85)).toFixed(2)),
      keywords,
      summary: `[${top.department} · ${bestCat}${district && district !== "all" ? ` in ${district}` : ""}] ${shortLead}`,
      similar_complaints: similar,
      department_candidates: candidates.slice(0, 3),
      explainability: [
        top.matched_terms.length > 0
          ? `Matched domain keywords for ${top.department}: ${top.matched_terms.join(", ")}.`
          : `No strong domain keywords matched; low-confidence fallback guess.`,
        bestCatHits.length > 0
          ? `Category '${bestCat}' matched terms: ${bestCatHits.join(", ")}.`
          : `Defaulted to primary category '${bestCat}'.`,
        similar.length > 0
          ? `Found ${similar.length} similar demo complaint(s) (top score: ${Math.round(similar[0].similarity_score * 100)}%).`
          : "No closely matching complaints exceeded the similarity threshold."
      ],
      needs_human_review: lowConf,
      review_reason: lowConf
        ? "Low confidence or ambiguous domain match — human officer review recommended."
        : "Confidence meets demo triage threshold.",
      model_info: {
        engine: "Offline Browser Lexical Cosine Fallback (Not a Trained AI Model)",
        is_demo_prototype: true,
        limitations:
          "FastAPI Python NLP backend is not connected right now. Using transparent browser keyword/cosine demo fallback; not a trained AI model."
      }
    };
  }

  async function runComplaintAiAnalysis(description, district = null, excludeId = null) {
    if (state.backendConnected) {
      try {
        if (excludeId) {
          return await apiRequest(`/complaints/${encodeURIComponent(excludeId)}/ai-analysis`);
        }
        return await apiRequest("/ai/analyze", {
          method: "POST",
          body: JSON.stringify({ description, district: district || null })
        });
      } catch (_err) {
        // Fall through to honest offline fallback
      }
    }
    return localDemoFallbackAnalysis(description, district, excludeId);
  }

  function renderAiAnalysisHtml(analysis) {
    const deptPct = Math.round((analysis.department_confidence || 0) * 100);
    const catPct = Math.round((analysis.category_confidence || 0) * 100);
    const kwHtml =
      analysis.keywords && analysis.keywords.length > 0
        ? analysis.keywords.map((k) => `<span class="keyword-chip">${escapeHtml(k)}</span>`).join("")
        : '<span class="keyword-chip">No salient keywords</span>';

    const simHtml =
      analysis.similar_complaints && analysis.similar_complaints.length > 0
        ? analysis.similar_complaints
            .map(
              (s) => `
              <div class="similarity-row">
                <div>
                  <strong>${escapeHtml(s.id)}</strong> · ${escapeHtml(s.district)} (${escapeHtml(s.department)})
                  <div style="font-size:0.76rem;color:#475569;">${escapeHtml(s.title)}</div>
                </div>
                <span class="pill-tag pill-blue">${Math.round((s.similarity_score || 0) * 100)}% similar</span>
              </div>
            `
            )
            .join("")
        : '<p style="margin:0;">No closely matching similar complaints found in current demo records.</p>';

    const reviewBanner = analysis.needs_human_review
      ? `<div class="review-warning-box"><strong>Needs Human Review:</strong> ${escapeHtml(analysis.review_reason)}</div>`
      : "";

    const explainHtml = (analysis.explainability || [])
      .map((line) => `<li>${escapeHtml(line)}</li>`)
      .join("");

    return `
      ${reviewBanner}
      <div><strong>Detected Language:</strong> ${escapeHtml(analysis.detected_language)}</div>
      <div>
        <strong>Suggested Department &amp; Category:</strong>
        ${escapeHtml(analysis.suggested_department)} (${deptPct}% conf.) &rarr; ${escapeHtml(analysis.suggested_category)} (${catPct}% conf.)
      </div>
      <div><strong>Short Summary:</strong> ${escapeHtml(analysis.summary)}</div>
      <div>
        <strong>Extracted Keywords:</strong>
        <div class="keyword-chips" style="margin-top:4px;">${kwHtml}</div>
      </div>
      <div>
        <strong>Similar Complaints Detected:</strong>
        <div class="similarity-list" style="margin-top:4px;">${simHtml}</div>
      </div>
      <div>
        <strong>Why This Prediction (Explainability):</strong>
        <ul class="explain-list">${explainHtml}</ul>
      </div>
      <div class="ai-limit-note">
        <strong>Engine:</strong> ${escapeHtml(analysis.model_info?.engine || "Demo NLP")} — ${escapeHtml(analysis.model_info?.limitations || "")}
      </div>
    `;
  }

  async function openComplaintDetail(id) {
    let record = state.complaints.find((c) => c.id === id);
    if (!record) return;
    state.selectedComplaintId = id;

    if (state.backendConnected) {
      try {
        const fresh = await apiRequest(`/complaints/${encodeURIComponent(id)}`);
        record = mapApiComplaint(fresh);
      } catch (_err) {
        // Fall back to in-memory record if backend request fails
      }
    }

    const aiAnalysis = await runComplaintAiAnalysis(`${record.title}. ${record.description}`, record.district, record.id);
    const kb = ROOT_CAUSE_KNOWLEDGE[record.department] || ROOT_CAUSE_KNOWLEDGE["Public Works"];
    dom.detailModalId.textContent = record.id;
    dom.detailModalTitle.textContent = record.title;
    dom.detailStatusSelect.value = record.status;

    const actionsHtml =
      record.officerActions && record.officerActions.length > 0
        ? `<div class="detail-box">
             <h4>Officer Actions Audit Log (SQLite)</h4>
             ${record.officerActions
               .map(
                 (a) =>
                   `<p style="margin-bottom:6px;"><strong>${escapeHtml(a.action_type)}</strong> (${escapeHtml(a.officer_role)}): ${escapeHtml(a.action_note)}</p>`
               )
               .join("")}
           </div>`
        : "";

    dom.detailModalBody.innerHTML = `
      <div class="detail-grid">
        <div class="detail-item">
          <label>State &amp; District</label>
          <span>${escapeHtml(record.state)} · ${escapeHtml(formatDistrictLabel(record.district))}</span>
        </div>
        <div class="detail-item">
          <label>Department &amp; Category</label>
          <span>${escapeHtml(record.department)} · ${escapeHtml(record.category)}</span>
        </div>
        <div class="detail-item">
          <label>Citizen Name / Alias</label>
          <span>${escapeHtml(record.citizenAlias)}</span>
        </div>
        <div class="detail-item">
          <label>Contact (Privacy Masked)</label>
          <span>${escapeHtml(record.maskedContact || "Not Provided (Optional)")}</span>
        </div>
        <div class="detail-item">
          <label>Preferred Language</label>
          <span>${escapeHtml(record.language)}</span>
        </div>
        <div class="detail-item">
          <label>Filed Date</label>
          <span>${escapeHtml(record.filedDate)}</span>
        </div>
        <div class="detail-item">
          <label>Priority &amp; Recurrence</label>
          <span>${escapeHtml(record.priority)} · ${record.isRepeat ? `Repeat (×${record.repeatCount})` : "First Report"}</span>
        </div>
      </div>

      <div class="detail-box">
        <h4>Complaint Description</h4>
        <p>${escapeHtml(record.description)}</p>
      </div>

      <div class="detail-box">
        <div class="title-row" style="margin-bottom:8px;">
          <h4 style="margin:0;">Explainable AI NLP Analysis</h4>
          <span class="badge ${aiAnalysis.needs_human_review ? "badge-medium" : "badge-resolved"}">
            ${aiAnalysis.needs_human_review ? "Needs Human Review" : "Auto-Triage Ready"}
          </span>
        </div>
        <div class="ai-preview-body">${renderAiAnalysisHtml(aiAnalysis)}</div>
      </div>

      <div class="detail-box">
        <h4>Simulated Domain Root-Cause Context (${escapeHtml(record.department)})</h4>
        <p><strong>${escapeHtml(kb.title)}:</strong> ${escapeHtml(kb.summary)}</p>
      </div>

      ${actionsHtml}
    `;

    dom.complaintDetailModal.classList.remove("hidden");
  }

  function closeComplaintDetail() {
    dom.complaintDetailModal.classList.add("hidden");
    state.selectedComplaintId = null;
  }

  function generateUniqueComplaintId() {
    const existingIds = new Set(state.complaints.map((c) => c.id));
    const yearSuffix = String(new Date().getFullYear()).slice(-2);
    let candidate = "";
    let guard = 0;

    do {
      const rand = Math.floor(1000 + Math.random() * 9000);
      candidate = `NIV-MP-${yearSuffix}-${rand}`;
      guard += 1;
    } while (existingIds.has(candidate) && guard < 120);

    if (existingIds.has(candidate)) {
      candidate = `NIV-MP-${Date.now().toString().slice(-6)}`;
    }
    return candidate;
  }

  function setFieldError(fieldEl, errorElId, message) {
    const errEl = document.getElementById(errorElId);
    const wrapper = fieldEl.closest(".form-field");
    if (errEl) errEl.textContent = message || "";
    if (wrapper) wrapper.classList.toggle("has-error", Boolean(message));
    if (fieldEl && fieldEl.setAttribute) {
      fieldEl.setAttribute("aria-invalid", message ? "true" : "false");
    }
  }

  function applyRegistrationLanguageUI(lang) {
    const isHi = lang === "Hindi";
    dom.regPortalTitle.textContent = isHi
      ? "जन शिकायत पंजीकरण पोर्टल (मध्य प्रदेश)"
      : "Public Grievance Registration Portal (Madhya Pradesh)";
    dom.regPortalSubtitle.textContent = isHi
      ? "मध्य प्रदेश के किसी भी जिले के लिए हिन्दी या अंग्रेज़ी में काल्पनिक डेमो शिकायत दर्ज करें।"
      : "Submit a fictional demo grievance in Hindi or English for any Madhya Pradesh district. Generates a unique ID and updates analytics live.";
    dom.lblRegState.innerHTML = isHi
      ? 'राज्य <span class="label-required">*</span>'
      : 'State <span class="label-required">*</span>';
    dom.lblRegDistrict.innerHTML = isHi
      ? 'मध्य प्रदेश जिला (55 जिले) <span class="label-required">*</span>'
      : 'Madhya Pradesh District (55 Districts) <span class="label-required">*</span>';
    dom.lblRegDepartment.innerHTML = isHi
      ? 'विभाग <span class="label-required">*</span>'
      : 'Department <span class="label-required">*</span>';
    dom.lblRegCategory.innerHTML = isHi
      ? 'शिकायत श्रेणी <span class="label-required">*</span>'
      : 'Complaint Category <span class="label-required">*</span>';
    dom.lblRegCitizenName.innerHTML = isHi
      ? 'नागरिक का नाम <span class="label-optional">(वैकल्पिक)</span>'
      : 'Citizen Name <span class="label-optional">(Optional)</span>';
    dom.lblRegMobileNumber.innerHTML = isHi
      ? 'मोबाइल नंबर <span class="label-optional">(वैकल्पिक · गोपनीय)</span>'
      : 'Mobile Number <span class="label-optional">(Optional · Masked)</span>';
    dom.lblRegDate.innerHTML = isHi
      ? 'शिकायत की तारीख <span class="label-required">*</span>'
      : 'Complaint Date <span class="label-required">*</span>';
    dom.lblRegLanguage.innerHTML = isHi
      ? 'फ़ॉर्म एवं पसंदीदा भाषा <span class="label-required">*</span>'
      : 'Form &amp; Preferred Language <span class="label-required">*</span>';
    dom.lblRegPriority.textContent = isHi ? "प्राथमिकता स्तर" : "Severity / Priority";
    dom.lblRegRepeat.textContent = isHi
      ? "इसे इस जिले की बार-बार आने वाली समस्या के रूप में चिह्नित करें"
      : "Flag as a recurring issue in this district";
    dom.lblRegDescription.innerHTML = isHi
      ? 'शिकायत का विवरण (हिन्दी या अंग्रेज़ी) <span class="label-required">*</span>'
      : 'Complaint Description (Hindi or English) <span class="label-required">*</span>';
    dom.regSubmitBtn.textContent = isHi ? "डेमो शिकायत दर्ज करें" : "Submit Demo Complaint";
    dom.regResetBtn.textContent = isHi ? "फ़ॉर्म साफ़ करें" : "Clear Form";
    dom.regSuccessHeading.textContent = isHi
      ? "शिकायत सफलतापूर्वक दर्ज — यूनिक आईडी:"
      : "Grievance Registered Successfully — Unique ID:";
  }

  function clearRegistrationErrors() {
    setFieldError(dom.regState, "errRegState", "");
    setFieldError(dom.regDistrictBtn, "errRegDistrict", "");
    setFieldError(dom.regDepartment, "errRegDepartment", "");
    setFieldError(dom.regCategory, "errRegCategory", "");
    setFieldError(dom.regCitizenName, "errRegCitizenName", "");
    setFieldError(dom.regMobileNumber, "errRegMobileNumber", "");
    setFieldError(dom.regDate, "errRegDate", "");
    setFieldError(dom.regDescription, "errRegDescription", "");
    const langErr = document.getElementById("errRegLanguage");
    const langGroup = document.querySelector(".language-toggle-group");
    if (langErr) langErr.textContent = "";
    if (langGroup && langGroup.closest(".form-field")) {
      langGroup.closest(".form-field").classList.remove("has-error");
    }
  }

  function validateRegistrationForm() {
    clearRegistrationErrors();
    let firstInvalid = null;

    const stateVal = dom.regState.value;
    const districtVal = dom.regDistrictValue.value;
    const department = dom.regDepartment.value;
    const category = dom.regCategory.value;
    const citizenName = dom.regCitizenName.value.trim();
    const rawMobile = dom.regMobileNumber.value.trim();
    const mobileDigits = rawMobile.replace(/\D/g, "");
    const dateVal = dom.regDate.value;
    const description = dom.regDescription.value.trim();
    const langInput = dom.regForm.querySelector('input[name="regLanguage"]:checked');
    const language = langInput ? langInput.value : "";

    if (stateVal !== MP_STATE.name) {
      setFieldError(dom.regState, "errRegState", "Please select Madhya Pradesh.");
      firstInvalid = firstInvalid || dom.regState;
    }

    if (!DISTRICT_MAP.has(districtVal)) {
      setFieldError(dom.regDistrictBtn, "errRegDistrict", "Please select one of the 55 Madhya Pradesh districts.");
      firstInvalid = firstInvalid || dom.regDistrictBtn;
    }

    if (!MP_DEPARTMENTS.includes(department)) {
      setFieldError(dom.regDepartment, "errRegDepartment", "Please select a department.");
      firstInvalid = firstInvalid || dom.regDepartment;
    }

    if (!category) {
      setFieldError(dom.regCategory, "errRegCategory", "Please choose a complaint category.");
      firstInvalid = firstInvalid || dom.regCategory;
    }

    if (citizenName && citizenName.length < 2) {
      setFieldError(dom.regCitizenName, "errRegCitizenName", "Enter at least 2 characters or leave blank.");
      firstInvalid = firstInvalid || dom.regCitizenName;
    }

    if (rawMobile && !/^\d{10}$/.test(mobileDigits)) {
      setFieldError(
        dom.regMobileNumber,
        "errRegMobileNumber",
        "Enter a valid 10-digit demo mobile number or leave blank."
      );
      firstInvalid = firstInvalid || dom.regMobileNumber;
    }

    const today = getTodayIsoDate();
    if (!dateVal) {
      setFieldError(dom.regDate, "errRegDate", "Please select a complaint date.");
      firstInvalid = firstInvalid || dom.regDate;
    } else if (dateVal > today) {
      setFieldError(dom.regDate, "errRegDate", "Complaint date cannot be in the future.");
      firstInvalid = firstInvalid || dom.regDate;
    }

    if (!language || (language !== "English" && language !== "Hindi")) {
      const langErr = document.getElementById("errRegLanguage");
      const langGroup = document.querySelector(".language-toggle-group");
      if (langErr) langErr.textContent = "Please choose English or Hindi.";
      if (langGroup && langGroup.closest(".form-field")) {
        langGroup.closest(".form-field").classList.add("has-error");
      }
      firstInvalid = firstInvalid || document.getElementById("langEnglish");
    }

    if (!description || description.length < 12) {
      setFieldError(
        dom.regDescription,
        "errRegDescription",
        "Please enter at least 12 characters (Hindi or English)."
      );
      firstInvalid = firstInvalid || dom.regDescription;
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return null;
    }

    return {
      stateVal,
      districtVal,
      department,
      category,
      citizenName,
      maskedContact: maskMobileNumber(mobileDigits),
      dateVal,
      language,
      description,
      priority: dom.regPriority.value || "Medium",
      isRepeat: dom.regIsRepeat.checked
    };
  }

  function resetRegistrationForm() {
    dom.regForm.reset();
    clearRegistrationErrors();
    dom.regState.value = MP_STATE.name;
    dom.regDistrictValue.value = "";
    dom.regDistrictLabel.textContent = "Select a Madhya Pradesh district...";
    populateRegCategoryOptions("");
    const today = getTodayIsoDate();
    dom.regDate.value = today;
    dom.regDate.max = today;
    dom.regCharCount.textContent = "0 / 500";
    dom.regAiPreviewCard.classList.add("hidden");
    state.lastAiSuggestion = null;
    applyRegistrationLanguageUI("English");
    renderRegDistrictOptions("");
  }

  /* ------------------------------------------------------------------------
     12. CSV Export & Reset
     ------------------------------------------------------------------------ */
  function exportFilteredCsv() {
    const rows = getFilteredComplaints();
    if (rows.length === 0) {
      showToast("No matching demo records to export.");
      return;
    }

    const headers = [
      "ID",
      "State",
      "District (MP)",
      "Department",
      "Category",
      "Citizen Name / Alias",
      "Contact (Masked)",
      "Language",
      "Status",
      "Priority",
      "Repeat Flag",
      "Repeat Count",
      "Filed Date",
      "Description (DEMO DATA)"
    ];

    const csvEscape = (val) => `"${String(val).replace(/"/g, '""')}"`;
    const lines = [headers.map(csvEscape).join(",")];

    rows.forEach((r) => {
      lines.push(
        [
          r.id,
          r.state,
          formatDistrictLabel(r.district),
          r.department,
          r.category,
          r.citizenAlias,
          r.maskedContact || "Not Provided",
          r.language,
          r.status,
          r.priority,
          r.isRepeat ? "Repeat" : "First Report",
          r.repeatCount,
          r.filedDate,
          r.description
        ]
          .map(csvEscape)
          .join(",")
      );
    });

    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "nivaran-ai-mp-demo-complaints.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${rows.length} MP demo records to CSV.`);
  }

  function resetAllFilters(shouldRender = true) {
    state.filters = {
      search: "",
      district: "all",
      department: "all",
      category: "all",
      status: "all",
      language: "all",
      repeatOnly: false,
      kpiMode: "all"
    };
    state.currentPage = 1;
    dom.globalSearchInput.value = "";
    dom.tableIdSearchInput.value = "";
    dom.filterStatus.value = "all";
    dom.filterLanguage.value = "all";
    dom.filterRepeatBtn.classList.remove("active");
    dom.filterRepeatBtn.setAttribute("aria-pressed", "false");
    updateScopedDepartmentAndCategorySelects();
    if (shouldRender) {
      renderDashboard();
    }
  }

  async function resetDemoDataset() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(ACTIONS_STORAGE_KEY);
    } catch (_err) {
      // Ignore storage error
    }

    if (state.backendConnected) {
      try {
        await apiRequest("/demo/reset", { method: "POST" });
        await syncFromBackend();
      } catch (_err) {
        updateBackendBadge(false);
        state.complaints = loadComplaintsFromStorage();
      }
    } else {
      state.complaints = loadComplaintsFromStorage();
    }

    state.notifications = structuredClone(INITIAL_NOTIFICATIONS);
    state.preventiveActions = {};
    dom.regSuccessBanner.classList.add("hidden");
    resetRegistrationForm();
    resetAllFilters();
    showToast("Madhya Pradesh demo dataset restored.");
  }

  /* ------------------------------------------------------------------------
     13. Event Listeners
     ------------------------------------------------------------------------ */
  function closeMobileSidebar() {
    dom.sidebar.classList.remove("open");
    dom.sidebarBackdrop.classList.remove("open");
  }

  function bindEvents() {
    // Mobile sidebar drawer
    dom.mobileMenuBtn.addEventListener("click", () => {
      dom.sidebar.classList.add("open");
      dom.sidebarBackdrop.classList.add("open");
    });
    dom.closeSidebarBtn.addEventListener("click", closeMobileSidebar);
    dom.sidebarBackdrop.addEventListener("click", closeMobileSidebar);

    // Sidebar view navigation
    dom.navItems.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeView = btn.dataset.view;
        applyActiveView();
        closeMobileSidebar();
      });
    });

    dom.topbarNotifBtn.addEventListener("click", () => {
      state.activeView = "notifications";
      applyActiveView();
    });

    dom.openRegisterBtn.addEventListener("click", () => {
      state.activeView = "register";
      applyActiveView();
      dom.registerSection.scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(() => dom.regDistrictBtn.focus(), 180);
    });

    // District name display language toggle (Bilingual / EN / HI)
    dom.districtDisplayLang.addEventListener("change", (e) => {
      state.districtDisplayLang = e.target.value;
      if (dom.regDistrictValue.value) {
        dom.regDistrictLabel.textContent = formatDistrictLabel(dom.regDistrictValue.value);
      }
      renderDashboard();
    });

    // Filter District Searchable Combobox
    dom.filterDistrictBtn.addEventListener("click", () => {
      const isOpen = !dom.filterDistrictMenu.classList.contains("hidden");
      closeCombobox(dom.regDistrictMenu, dom.regDistrictBtn);
      if (isOpen) {
        closeCombobox(dom.filterDistrictMenu, dom.filterDistrictBtn);
      } else {
        openCombobox(dom.filterDistrictMenu, dom.filterDistrictBtn, dom.filterDistrictSearch);
      }
    });

    dom.filterDistrictSearch.addEventListener("input", (e) => {
      renderFilterDistrictOptions(e.target.value);
    });

    dom.filterDistrictSearch.addEventListener("keydown", (e) => {
      const opts = Array.from(dom.filterDistrictOptions.querySelectorAll(".combobox-option"));
      if (opts.length === 0) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        state.filterKbdIdx = (state.filterKbdIdx + 1) % opts.length;
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        state.filterKbdIdx = state.filterKbdIdx <= 0 ? opts.length - 1 : state.filterKbdIdx - 1;
      } else if (e.key === "Enter") {
        e.preventDefault();
        const target = opts[state.filterKbdIdx >= 0 ? state.filterKbdIdx : 0];
        if (target) selectFilterDistrict(target.dataset.filterDistrict);
        return;
      } else {
        return;
      }
      opts.forEach((el, idx) => el.classList.toggle("kbd-active", idx === state.filterKbdIdx));
      opts[state.filterKbdIdx]?.scrollIntoView({ block: "nearest" });
    });

    dom.filterDistrictOptions.addEventListener("click", (e) => {
      const opt = e.target.closest("[data-filter-district]");
      if (!opt) return;
      selectFilterDistrict(opt.dataset.filterDistrict);
    });

    // Registration District Searchable Combobox
    dom.regDistrictBtn.addEventListener("click", () => {
      const isOpen = !dom.regDistrictMenu.classList.contains("hidden");
      closeCombobox(dom.filterDistrictMenu, dom.filterDistrictBtn);
      if (isOpen) {
        closeCombobox(dom.regDistrictMenu, dom.regDistrictBtn);
      } else {
        openCombobox(dom.regDistrictMenu, dom.regDistrictBtn, dom.regDistrictSearch);
      }
    });

    dom.regDistrictSearch.addEventListener("input", (e) => {
      renderRegDistrictOptions(e.target.value);
    });

    dom.regDistrictSearch.addEventListener("keydown", (e) => {
      const opts = Array.from(dom.regDistrictOptions.querySelectorAll(".combobox-option"));
      if (opts.length === 0) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        state.regKbdIdx = (state.regKbdIdx + 1) % opts.length;
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        state.regKbdIdx = state.regKbdIdx <= 0 ? opts.length - 1 : state.regKbdIdx - 1;
      } else if (e.key === "Enter") {
        e.preventDefault();
        const target = opts[state.regKbdIdx >= 0 ? state.regKbdIdx : 0];
        if (target) {
          const distName = target.dataset.regDistrict;
          dom.regDistrictValue.value = distName;
          dom.regDistrictLabel.textContent = formatDistrictLabel(distName);
          setFieldError(dom.regDistrictBtn, "errRegDistrict", "");
          closeCombobox(dom.regDistrictMenu, dom.regDistrictBtn);
          renderRegDistrictOptions(dom.regDistrictSearch.value);
        }
        return;
      } else {
        return;
      }
      opts.forEach((el, idx) => el.classList.toggle("kbd-active", idx === state.regKbdIdx));
      opts[state.regKbdIdx]?.scrollIntoView({ block: "nearest" });
    });

    dom.regDistrictOptions.addEventListener("click", (e) => {
      const opt = e.target.closest("[data-reg-district]");
      if (!opt) return;
      const distName = opt.dataset.regDistrict;
      dom.regDistrictValue.value = distName;
      dom.regDistrictLabel.textContent = formatDistrictLabel(distName);
      setFieldError(dom.regDistrictBtn, "errRegDistrict", "");
      closeCombobox(dom.regDistrictMenu, dom.regDistrictBtn);
      renderRegDistrictOptions(dom.regDistrictSearch.value);
    });

    // Close comboboxes when clicking outside
    document.addEventListener("click", (e) => {
      if (!dom.filterDistrictCombobox.contains(e.target)) {
        closeCombobox(dom.filterDistrictMenu, dom.filterDistrictBtn);
      }
      if (!dom.regDistrictCombobox.contains(e.target)) {
        closeCombobox(dom.regDistrictMenu, dom.regDistrictBtn);
      }
    });

    // Global Search & Table ID Search (Synced)
    dom.globalSearchInput.addEventListener("input", (e) => {
      state.filters.search = e.target.value;
      state.currentPage = 1;
      dom.tableIdSearchInput.value = e.target.value;
      renderDashboard();
    });

    dom.tableIdSearchInput.addEventListener("input", (e) => {
      state.filters.search = e.target.value;
      state.currentPage = 1;
      dom.globalSearchInput.value = e.target.value;
      renderDashboard();
    });

    dom.filterDepartment.addEventListener("change", (e) => {
      state.filters.department = e.target.value;
      state.currentPage = 1;
      updateScopedDepartmentAndCategorySelects();
      renderDashboard();
    });

    dom.filterCategory.addEventListener("change", (e) => {
      state.filters.category = e.target.value;
      state.currentPage = 1;
      renderDashboard();
    });

    dom.filterStatus.addEventListener("change", (e) => {
      state.filters.status = e.target.value;
      state.currentPage = 1;
      state.filters.kpiMode = e.target.value === "open" ? "Pending" : e.target.value;
      renderDashboard();
    });

    dom.filterLanguage.addEventListener("change", (e) => {
      state.filters.language = e.target.value;
      state.currentPage = 1;
      renderDashboard();
    });

    dom.filterRepeatBtn.addEventListener("click", () => {
      state.filters.repeatOnly = !state.filters.repeatOnly;
      state.currentPage = 1;
      dom.filterRepeatBtn.classList.toggle("active", state.filters.repeatOnly);
      dom.filterRepeatBtn.setAttribute("aria-pressed", String(state.filters.repeatOnly));
      state.filters.kpiMode = state.filters.repeatOnly ? "repeat" : "all";
      renderDashboard();
    });

    dom.resetFiltersBtn.addEventListener("click", () => resetAllFilters(true));
    dom.emptyResetBtn.addEventListener("click", () => resetAllFilters(true));
    dom.resetDemoBtn.addEventListener("click", resetDemoDataset);

    dom.sortSelect.addEventListener("change", (e) => {
      state.sortBy = e.target.value;
      state.currentPage = 1;
      renderComplaintsTable(getFilteredComplaints());
    });

    dom.pageSizeSelect.addEventListener("change", (e) => {
      state.pageSize = e.target.value === "all" ? "all" : Number(e.target.value);
      state.currentPage = 1;
      renderComplaintsTable(getFilteredComplaints());
    });

    dom.paginationControls.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-page]");
      if (!btn || btn.disabled) return;
      state.currentPage = Number(btn.dataset.page);
      renderComplaintsTable(getFilteredComplaints());
    });

    // 55-District Matrix Search, Sort, View Toggle & Click-to-Select
    dom.directorySearchInput.addEventListener("input", (e) => {
      state.directorySearch = e.target.value;
      renderAll55DistrictsMatrix();
    });

    dom.directoryFilterMode.addEventListener("change", (e) => {
      state.directoryMode = e.target.value;
      renderAll55DistrictsMatrix();
    });

    dom.directorySortMode.addEventListener("change", (e) => {
      state.directorySort = e.target.value;
      renderAll55DistrictsMatrix();
    });

    dom.dirViewCardsBtn.addEventListener("click", () => {
      state.directoryView = "cards";
      renderAll55DistrictsMatrix();
    });

    dom.dirViewTableBtn.addEventListener("click", () => {
      state.directoryView = "table";
      renderAll55DistrictsMatrix();
    });

    dom.all55DistrictsGrid.addEventListener("click", (e) => {
      const card = e.target.closest("[data-matrix-district]");
      if (!card) return;
      const picked = card.dataset.matrixDistrict;
      selectFilterDistrict(state.filters.district === picked ? "all" : picked);
    });

    dom.all55DistrictsTableBody.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-matrix-district]");
      if (!btn) return;
      const picked = btn.dataset.matrixDistrict;
      selectFilterDistrict(state.filters.district === picked ? "all" : picked);
    });

    // Interactive KPI Cards
    dom.kpiCards.forEach((card) => {
      card.addEventListener("click", () => {
        const targetMode = card.dataset.kpiFilter;
        if (targetMode === "all" || state.filters.kpiMode === targetMode) {
          state.filters.kpiMode = "all";
          state.filters.status = "all";
          state.filters.repeatOnly = false;
        } else if (targetMode === "Resolved") {
          state.filters.kpiMode = "Resolved";
          state.filters.status = "Resolved";
          state.filters.repeatOnly = false;
        } else if (targetMode === "Pending") {
          state.filters.kpiMode = "Pending";
          state.filters.status = "open";
          state.filters.repeatOnly = false;
        } else if (targetMode === "repeat") {
          state.filters.kpiMode = "repeat";
          state.filters.status = "all";
          state.filters.repeatOnly = true;
        }

        dom.filterStatus.value = state.filters.status;
        dom.filterRepeatBtn.classList.toggle("active", state.filters.repeatOnly);
        dom.filterRepeatBtn.setAttribute("aria-pressed", String(state.filters.repeatOnly));
        renderDashboard();
      });
    });

    // Department Canvas Chart interactions
    dom.deptChartCanvas.addEventListener("mousemove", (e) => {
      const rect = dom.deptChartCanvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const hit = state.deptHitboxes.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
      if (hit) {
        const { dept, total, resolved, repeat } = hit.item;
        dom.deptChartTooltip.innerHTML = `<strong>${escapeHtml(dept)}</strong><br>Total: ${total} · Resolved: ${resolved} · Repeat: ${repeat}`;
        dom.deptChartTooltip.style.left = `${hit.cx}px`;
        dom.deptChartTooltip.style.top = `${Math.max(46, y)}px`;
        dom.deptChartTooltip.classList.add("visible");
      } else {
        dom.deptChartTooltip.classList.remove("visible");
      }
    });

    dom.deptChartCanvas.addEventListener("mouseleave", () => {
      dom.deptChartTooltip.classList.remove("visible");
    });

    dom.deptChartCanvas.addEventListener("click", (e) => {
      const rect = dom.deptChartCanvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const hit = state.deptHitboxes.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
      if (hit) {
        const nextDept = state.filters.department === hit.item.dept ? "all" : hit.item.dept;
        state.filters.department = nextDept;
        updateScopedDepartmentAndCategorySelects();
        renderDashboard();
      }
    });

    // District/Category Comparison Canvas Chart interactions
    dom.districtChartCanvas.addEventListener("mousemove", (e) => {
      const rect = dom.districtChartCanvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const hit = state.districtHitboxes.find((b) => y >= b.y && y <= b.y + b.h && x >= 10 && x <= rect.width);
      if (hit) {
        const { fullLabel, total, resolved, repeat } = hit.item;
        dom.districtChartTooltip.innerHTML = `<strong>${escapeHtml(fullLabel)}</strong><br>Total: ${total} · Repeat: ${repeat} · Resolved: ${resolved}`;
        dom.districtChartTooltip.style.left = `${Math.min(rect.width - 90, Math.max(95, x))}px`;
        dom.districtChartTooltip.style.top = `${Math.max(36, hit.cy - 10)}px`;
        dom.districtChartTooltip.classList.add("visible");
      } else {
        dom.districtChartTooltip.classList.remove("visible");
      }
    });

    dom.districtChartCanvas.addEventListener("mouseleave", () => {
      dom.districtChartTooltip.classList.remove("visible");
    });

    dom.districtChartCanvas.addEventListener("click", (e) => {
      const rect = dom.districtChartCanvas.getBoundingClientRect();
      const y = e.clientY - rect.top;
      const hit = state.districtHitboxes.find((b) => y >= b.y && y <= b.y + b.h);
      if (!hit) return;
      if (hit.item.kind === "district") {
        selectFilterDistrict(hit.item.key);
      } else if (hit.item.kind === "category") {
        const nextCat = state.filters.category === hit.item.key ? "all" : hit.item.key;
        state.filters.category = nextCat;
        dom.filterCategory.value = nextCat;
        renderDashboard();
      }
    });

    // Top 10 Recurring Grid / Category Pill clicks
    dom.top10RecurringGrid.addEventListener("click", (e) => {
      const distBtn = e.target.closest("[data-district-pick]");
      if (distBtn) {
        selectFilterDistrict(distBtn.dataset.districtPick);
        return;
      }
      const catBtn = e.target.closest("[data-category-pick]");
      if (catBtn) {
        const cat = catBtn.dataset.categoryPick;
        const nextCat = state.filters.category === cat ? "all" : cat;
        state.filters.category = nextCat;
        dom.filterCategory.value = nextCat;
        renderDashboard();
      }
    });

    // AI Pattern Scan, Evidence Inspection & Officer Review
    dom.reanalyzeBtn.addEventListener("click", () => {
      renderAISection(getDistrictScopedComplaints());
      showToast("Madhya Pradesh root cause cluster scan refreshed.");
    });

    dom.rootCausesList.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-evidence-id]");
      if (!btn) return;
      openComplaintDetail(btn.dataset.evidenceId);
    });

    dom.recommendationsList.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-review-action]");
      if (!btn) return;
      const actionId = btn.dataset.actionId;
      const noteInput = dom.recommendationsList.querySelector(`[data-note-for="${CSS.escape(actionId)}"]`);
      const reviewNote = noteInput ? noteInput.value.trim() : "";
      submitOfficerActionReview(
        actionId,
        btn.dataset.reviewAction,
        btn.dataset.actionDist,
        btn.dataset.actionDept,
        btn.dataset.actionCat,
        reviewNote
      );
    });

    // Registration Form Events
    dom.regDepartment.addEventListener("change", (e) => {
      populateRegCategoryOptions(e.target.value);
      setFieldError(dom.regDepartment, "errRegDepartment", "");
      setFieldError(dom.regCategory, "errRegCategory", "");
    });

    dom.regCategory.addEventListener("change", () => setFieldError(dom.regCategory, "errRegCategory", ""));
    dom.regDate.addEventListener("change", () => setFieldError(dom.regDate, "errRegDate", ""));
    dom.regCitizenName.addEventListener("input", () => setFieldError(dom.regCitizenName, "errRegCitizenName", ""));

    dom.regMobileNumber.addEventListener("input", (e) => {
      const cleaned = e.target.value.replace(/\D/g, "").slice(0, 10);
      e.target.value = cleaned;
      if (!cleaned || cleaned.length === 10) {
        setFieldError(dom.regMobileNumber, "errRegMobileNumber", "");
      }
    });

    dom.regForm.querySelectorAll('input[name="regLanguage"]').forEach((radio) => {
      radio.addEventListener("change", (e) => {
        applyRegistrationLanguageUI(e.target.value);
      });
    });

    dom.regDescription.addEventListener("input", (e) => {
      dom.regCharCount.textContent = `${e.target.value.length} / 500`;
      if (e.target.value.trim().length >= 12) {
        setFieldError(dom.regDescription, "errRegDescription", "");
      }
    });

    dom.regResetBtn.addEventListener("click", () => {
      resetRegistrationForm();
      dom.regSuccessBanner.classList.add("hidden");
    });

    dom.regAiAnalyzeBtn.addEventListener("click", async () => {
      const desc = dom.regDescription.value.trim();
      if (desc.length < 6) {
        setFieldError(
          dom.regDescription,
          "errRegDescription",
          "Enter at least 6 characters (Hindi or English) to run AI analysis."
        );
        dom.regDescription.focus();
        return;
      }
      setFieldError(dom.regDescription, "errRegDescription", "");

      const dist = dom.regDistrictValue.value || null;
      const result = await runComplaintAiAnalysis(desc, dist, null);
      state.lastAiSuggestion = result;

      dom.regAiEngineBadge.textContent = state.backendConnected ? "FastAPI NLP Engine" : "Offline Demo Fallback";
      dom.regAiReviewBadge.textContent = result.needs_human_review ? "Needs Human Review" : "Auto-Triage Ready";
      dom.regAiReviewBadge.className = `badge ${result.needs_human_review ? "badge-medium" : "badge-resolved"}`;
      dom.regAiPreviewBody.innerHTML = renderAiAnalysisHtml(result);
      dom.regAiPreviewCard.classList.remove("hidden");
    });

    dom.regApplyAiBtn.addEventListener("click", () => {
      const sug = state.lastAiSuggestion;
      if (!sug) return;
      if (MP_DEPARTMENTS.includes(sug.suggested_department)) {
        dom.regDepartment.value = sug.suggested_department;
        populateRegCategoryOptions(sug.suggested_department);
        dom.regCategory.value = sug.suggested_category;
        setFieldError(dom.regDepartment, "errRegDepartment", "");
        setFieldError(dom.regCategory, "errRegCategory", "");
        showToast(`Applied AI suggestion: ${sug.suggested_department} → ${sug.suggested_category}`);
      }
    });

    dom.regDismissSuccessBtn.addEventListener("click", () => {
      dom.regSuccessBanner.classList.add("hidden");
    });

    dom.regInspectCreatedBtn.addEventListener("click", () => {
      if (state.lastCreatedComplaintId) {
        openComplaintDetail(state.lastCreatedComplaintId);
      }
    });

    dom.regGoOverviewBtn.addEventListener("click", () => {
      state.activeView = "overview";
      applyActiveView();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    dom.regForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const validated = validateRegistrationForm();
      if (!validated) {
        showToast("Please fix the highlighted validation errors.");
        return;
      }

      let newRecord = null;
      let usedBackend = false;

      // Submit to FastAPI + SQLite backend if reachable; gracefully fall back to localStorage
      if (state.backendConnected) {
        try {
          const created = await apiRequest("/complaints", {
            method: "POST",
            body: JSON.stringify({
              state: validated.stateVal,
              district: validated.districtVal,
              department: validated.department,
              category: validated.category,
              description: validated.description,
              language: validated.language,
              filed_date: validated.dateVal,
              citizen_name: validated.citizenName || null,
              mobile_number: dom.regMobileNumber.value.trim() || null,
              priority: validated.priority,
              is_repeat: validated.isRepeat
            })
          });
          newRecord = mapApiComplaint(created);
          usedBackend = true;
        } catch (err) {
          if (err && err.status) {
            showToast(`Validation error: ${err.message}`);
            return;
          }
          updateBackendBadge(false);
        }
      }

      if (!newRecord) {
        const uniqueId = generateUniqueComplaintId();
        const headline =
          validated.description.length > 68
            ? `${validated.description.slice(0, 65)}...`
            : validated.description;

        newRecord = {
          id: uniqueId,
          state: validated.stateVal,
          district: validated.districtVal,
          department: validated.department,
          category: validated.category,
          title: headline,
          description: validated.description,
          language: validated.language,
          status: validated.priority === "High" && validated.isRepeat ? "Escalated" : "Pending",
          priority: validated.priority,
          isRepeat: validated.isRepeat,
          repeatCount: validated.isRepeat ? 2 : 1,
          filedDate: validated.dateVal,
          citizenAlias: validated.citizenName || "Anonymous Citizen (Demo)",
          maskedContact: validated.maskedContact
        };
      }

      state.complaints.unshift(newRecord);
      state.lastCreatedComplaintId = newRecord.id;
      saveComplaintsToStorage();

      state.notifications.unshift({
        id: `NOTIF-${Date.now()}`,
        title: `New MP Complaint: ${newRecord.id}`,
        body: `${formatDistrictLabel(newRecord.district)} · ${newRecord.department} (${newRecord.language}) saved in ${usedBackend ? "SQLite database" : "demo storage"}.`,
        severity: newRecord.isRepeat ? "warning" : "info",
        time: "Just now",
        read: false,
        filterDept: newRecord.department,
        filterDistrict: newRecord.district
      });

      dom.regSuccessId.textContent = newRecord.id;
      const contactPart = newRecord.maskedContact ? ` · Contact: ${newRecord.maskedContact}` : "";
      dom.regSuccessMeta.textContent = `${newRecord.state} · ${formatDistrictLabel(newRecord.district)} · ${newRecord.department} (${newRecord.category}) · ${newRecord.language}${contactPart}`;
      dom.regSuccessBanner.classList.remove("hidden");

      resetRegistrationForm();
      resetAllFilters(false);
      renderDashboard();
      showToast(
        `Registered ${newRecord.id} for ${formatDistrictLabel(newRecord.district, "en")} (${usedBackend ? "SQLite" : "localStorage"}).`
      );
    });

    // Table Inspect, Inline Status Update & Detail Modal
    dom.complaintsTableBody.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-inspect-id]");
      if (!btn) return;
      openComplaintDetail(btn.dataset.inspectId);
    });

    dom.complaintsTableBody.addEventListener("change", (e) => {
      const sel = e.target.closest("[data-inline-status-id]");
      if (!sel) return;
      updateComplaintStatus(sel.dataset.inlineStatusId, sel.value, false);
    });

    dom.closeDetailModalBtn.addEventListener("click", closeComplaintDetail);
    dom.complaintDetailModal.addEventListener("click", (e) => {
      if (e.target === dom.complaintDetailModal) closeComplaintDetail();
    });

    dom.quickStatusButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!state.selectedComplaintId) return;
        updateComplaintStatus(state.selectedComplaintId, btn.dataset.quickStatus, true);
      });
    });

    dom.saveDetailStatusBtn.addEventListener("click", () => {
      if (!state.selectedComplaintId) return;
      updateComplaintStatus(state.selectedComplaintId, dom.detailStatusSelect.value, true);
    });

    // Notifications Controls
    dom.markAllReadBtn.addEventListener("click", () => {
      state.notifications.forEach((n) => {
        n.read = true;
      });
      renderNotifications();
      showToast("All notifications marked as read.");
    });

    dom.notifFilterChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        state.notifFilter = chip.dataset.notifFilter;
        dom.notifFilterChips.forEach((c) => c.classList.toggle("active", c === chip));
        renderNotifications();
      });
    });

    dom.notificationsList.addEventListener("click", (e) => {
      const readBtn = e.target.closest("[data-notif-read]");
      if (readBtn) {
        const target = state.notifications.find((n) => n.id === readBtn.dataset.notifRead);
        if (target) target.read = true;
        renderNotifications();
        return;
      }

      const jumpBtn = e.target.closest("[data-notif-jump]");
      if (jumpBtn) {
        const target = state.notifications.find((n) => n.id === jumpBtn.dataset.notifJump);
        if (!target) return;
        target.read = true;
        state.filters.district = target.filterDistrict || "all";
        state.filters.department = target.filterDept || "all";
        updateScopedDepartmentAndCategorySelects();
        state.activeView = "overview";
        applyActiveView();
        renderDashboard();
      }
    });

    dom.exportCsvBtn.addEventListener("click", exportFilteredCsv);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeComplaintDetail();
        closeMobileSidebar();
        closeCombobox(dom.filterDistrictMenu, dom.filterDistrictBtn);
        closeCombobox(dom.regDistrictMenu, dom.regDistrictBtn);
      }
    });

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        renderCharts(getBaseScopedComplaints());
        if (state.activeRootCauseData) {
          drawComplaintTrendChart(state.activeRootCauseData.trend_series);
          drawInterventionTrendChart(state.activeRootCauseData.intervention_trend);
        }
      }, 120);
    });
  }

  /* ------------------------------------------------------------------------
     14. Initialize Application
     ------------------------------------------------------------------------ */
  function init() {
    updateScopedDepartmentAndCategorySelects();
    populateRegistrationSelects();
    bindEvents();
    applyActiveView();
    renderDashboard();
    // Attempt live FastAPI + SQLite sync without blocking initial UI render
    syncFromBackend();
  }

  init();
})();
