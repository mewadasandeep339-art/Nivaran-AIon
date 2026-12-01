/**
 * Nivaran AI — Fictional Madhya Pradesh Demo Dataset & Seed Generator
 * Note: 100% fictional simulated DEMO DATA. Not connected to CM Helpline 181.
 */
(function () {
  "use strict";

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

  function buildComplete55DistrictSeed(config, normalizeFn) {
    const districts = config.districts;
    const departments = config.departments.map((d) => d.name);
    const deptCats = config.departmentCategories;
    const base = INITIAL_MP_COMPLAINTS.map((c) => normalizeFn(c));
    const covered = new Set(base.map((c) => c.district));
    const statuses = ["Pending", "In Progress", "Resolved", "Escalated"];
    const priorities = ["High", "Medium", "Low"];
    let seq = 2637;

    districts.forEach((dist, idx) => {
      if (covered.has(dist.name)) return;

      const dept = departments[idx % departments.length];
      const cats = deptCats[dept] || ["General Service"];
      const cat = cats[idx % cats.length];
      const isHindi = idx % 2 === 1;
      const isRepeat = idx % 3 !== 2;
      const status = statuses[idx % statuses.length];
      const priority = priorities[idx % priorities.length];
      const day = String(18 + (idx % 12)).padStart(2, "0");

      base.push(
        normalizeFn({
          id: "NIV-MP-" + (seq++),
          state: "Madhya Pradesh",
          district: dist.name,
          department: dept,
          category: cat,
          title: isHindi
            ? dist.nameHi + " वार्ड " + ((idx % 12) + 1) + " में " + cat + " से संबंधित डेमो शिकायत"
            : cat + " service delivery complaint in " + dist.name + " Ward " + ((idx % 12) + 1),
          description: isHindi
            ? "DEMO DATA: " + dist.nameHi + " (" + dist.name + ") के नागरिकों द्वारा " + dept + " के अंतर्गत " + cat + " हेतु काल्पनिक परीक्षण शिकायत।"
            : "DEMO DATA: Simulated fictional grievance for " + dist.name + " under " + dept + " (" + cat + ") for district-wise dashboard testing.",
          language: isHindi ? "Hindi" : "English",
          status,
          priority,
          isRepeat,
          repeatCount: isRepeat ? 2 + (idx % 5) : 1,
          filedDate: "2026-11-" + day,
          citizenAlias: isHindi ? "नागरिक " + dist.nameHi + " (Demo)" : "Citizen #" + dist.id + " (Demo)"
        })
      );

      if (idx % 2 === 0) {
        const dept2 = departments[(idx + 2) % departments.length];
        const cat2 = (deptCats[dept2] || ["Civic Service"])[0];
        base.push(
          normalizeFn({
            id: "NIV-MP-" + (seq++),
            state: "Madhya Pradesh",
            district: dist.name,
            department: dept2,
            category: cat2,
            title: cat2 + " follow-up resolution log in " + dist.name,
            description: "DEMO DATA: Secondary fictional record showing resolved status under " + dept2 + " in " + dist.name + ".",
            language: "English",
            status: "Resolved",
            priority: "Low",
            isRepeat: false,
            repeatCount: 1,
            filedDate: "2026-11-" + String(12 + (idx % 10)).padStart(2, "0"),
            citizenAlias: "Civic Forum " + dist.name + " (Demo)"
          })
        );
      }
    });

    return base;
  }

  window.NivaranDemoData = {
    INITIAL_MP_COMPLAINTS,
    ROOT_CAUSE_KNOWLEDGE,
    INITIAL_NOTIFICATIONS,
    buildComplete55DistrictSeed
  };
})();