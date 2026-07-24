/**
 * RAG context builders, shared by chat() and chatGuest().
 *
 * These four builders were previously duplicated inline in both flows of
 * aiChat.service.js. They produce the non-static DATA blocks appended to the
 * system prompt: platform metrics, the logged-in user's own profile/orders,
 * a multi-field tender search, and a specific tender-ID/ObjectId lookup.
 *
 * (Admin operational context used to live here too as buildAdminContext; it has
 * been removed — admins now fetch that data via the read tools.)
 */

// ── Bangladeshi district map (English + Bengali spellings) ───────────────────
const DISTRICT_MAP = {
  "Dhaka": ["dhaka", "ঢাকা"],
  "Faridpur": ["faridpur", "ফরিদপুর"],
  "Gazipur": ["gazipur", "গাজীপুর"],
  "Gopalganj": ["gopalganj", "গোপালগঞ্জ"],
  "Kishoreganj": ["kishoreganj", "কিশোরগঞ্জ"],
  "Madaripur": ["madaripur", "মাদারীপুর"],
  "Manikganj": ["manikganj", "মানিকগঞ্জ"],
  "Munshiganj": ["munshiganj", "মুন্সিগঞ্জ"],
  "Narayanganj": ["narayanganj", "নারায়ণগঞ্জ", "নারায়ানগঞ্জ"],
  "Narsingdi": ["narsingdi", "নরসিংদী"],
  "Rajbari": ["rajbari", "রাজবাড়ী", "রাজবাড়ী"],
  "Shariatpur": ["shariatpur", "শরীয়তপুর", "শরিয়তপুর"],
  "Tangail": ["tangail", "টাঙ্গাইল"],
  "Barishal": ["barishal", "বরিশাল"],
  "Barguna": ["barguna", "বরগুনা"],
  "Bhola": ["bhola", "ভোলা"],
  "Jhalokati": ["jhalokati", "ঝালকাঠি", "ঝালকাঠী"],
  "Patuakhali": ["patuakhali", "পটুয়াখালী", "পটুয়াখালী"],
  "Pirojpur": ["pirojpur", "পিরোজপুর"],
  "Chattogram": ["chattogram", "chittagong", "চট্টগ্রাম", "চিটাগাং"],
  "Bandarban": ["bandarban", "বান্দরবান"],
  "Brahmanbaria": ["brahmanbaria", "ব্রাহ্মণবাড়িয়া", "ব্রাহ্মণবাড়ীয়া", "বি-বাড়ীয়া"],
  "Chandpur": ["chandpur", "চাঁদপুর", "চাদপুর"],
  "Cumilla": ["cumilla", "comilla", "কুমিল্লা"],
  "Cox's Bazar": ["cox's bazar", "coxs bazar", "কক্সবাজার", "কক্স বাজার"],
  "Feni": ["feni", "ফেনী"],
  "Khagrachhari": ["khagrachhari", "খাগড়াছড়ি", "খাগড়াছড়ি"],
  "Lakshmipur": ["lakshmipur", "লক্ষ্মীপুর", "লক্ষীপুর"],
  "Noakhali": ["noakhali", "নোয়াখালী", "নোয়াখালী"],
  "Rangamati": ["rangamati", "রাঙ্গামাটি", "রাঙামাটি"],
  "Khulna": ["khulna", "খুলনা"],
  "Bagerhat": ["bagerhat", "বাগেরহাট"],
  "Chuadanga": ["chuadanga", "চুয়াডাঙ্গা", "চুয়াডাঙ্গা"],
  "Jashore": ["jashore", "jessore", "যশোর"],
  "Jhenaidah": ["jhenaidah", "jhenaidhat", "ঝিনাইদহ"],
  "Kushtia": ["kushtia", "কুষ্টিয়া", "কুষ্টিয়া"],
  "Magura": ["magura", "মাগুরা"],
  "Meherpur": ["meherpur", "মেহেরপুর"],
  "Narail": ["narail", "nড়াইল", "nড়াইল"],
  "Satkhira": ["satkhira", "সাতক্ষীরা", "সাতক্ষিরা"],
  "Mymensingh": ["mymensingh", "ময়মনসিংহ", "ময়মনসিংহ"],
  "Netrokona": ["netrokona", "নেত্রকোনা", "নেত্রকোণা"],
  "Sherpur": ["sherpur", "শেরপুর"],
  "Jamalpur": ["jamalpur", "জামালপুর"],
  "Rajshahi": ["rajshahi", "রাজশাহী"],
  "Bogura": ["bogura", "bogra", "বগুড়া", "বগুড়া"],
  "Joypurhat": ["joypurhat", "জয়পুরহাট", "জয়পুরহাট"],
  "Naogaon": ["naogaon", "নওগাঁ"],
  "Natore": ["natore", "নাটোর"],
  "Chapainawabganj": ["chapainawabganj", "nawabganj", "চাঁপাইনবাবগঞ্জ", "চাপাইনবাবগঞ্জ"],
  "Pabna": ["pabna", "পাবনা"],
  "Sirajganj": ["sirajganj", "সিরাজগঞ্জ"],
  "Rangpur": ["rangpur", "রংপুর"],
  "Dinajpur": ["dinajpur", "দিনাজপুর"],
  "Gaibandha": ["gaibandha", "গাইবান্ধা"],
  "Kurigram": ["kurigram", "কুড়িগ্রাম", "কুড়িগ্রাম"],
  "Lalmonirhat": ["lalmonirhat", "লালমনিরহাট"],
  "Nilphamari": ["nilphamari", "নীলফামারী", "নীলফামারি"],
  "Panchagarh": ["panchagarh", "পঞ্চগড়", "পঞ্চগড়"],
  "Thakurgaon": ["thakurgaon", "ঠাকুরগাঁও"],
  "Sylhet": ["sylhet", "সিলেট"],
  "Habiganj": ["habiganj", "হবিগঞ্জ"],
  "Moulvibazar": ["moulvibazar", "مৌলভীবাজার", "মৌলভী বাজার"],
  "Sunamganj": ["sunamganj", "সুনামগঞ্জ"],
};

const getMatchedDistrict = (text) => {
  if (!text) return null;
  const lower = text.toLowerCase();
  for (const [dbName, keywords] of Object.entries(DISTRICT_MAP)) {
    for (const kw of keywords) {
      if (lower.includes(kw)) return dbName;
    }
  }
  return null;
};

// Extract multi-field search parameters (district / organization / method / keyword) from a message.
const extractQueryFilters = (text) => {
  if (!text) return null;
  const lower = text.toLowerCase();
  const filters = {};

  const matchedDistrict = getMatchedDistrict(text);
  if (matchedDistrict) filters.locationDistrict = matchedDistrict;

  const orgs = ["lged", "dphe", "pwd", "bwdb", "rhd", "bpdb", "reb", "wasa", "desco", "caab", "nha", "egcb", "biwta"];
  for (const org of orgs) {
    if (lower.includes(org)) { filters.organization = new RegExp(org, "i"); break; }
  }
  if (!filters.organization) {
    if (lower.includes("এলজিইডি") || lower.includes("এল জি ই ডি") || lower.includes("স্থানীয় সরকার") || lower.includes("স্থানীয সরকার")) {
      filters.organization = /lged/i;
    } else if (lower.includes("জনস্বাস্থ্য") || lower.includes("ডিপিএইচই")) {
      filters.organization = /dphe/i;
    } else if (lower.includes("গণপূর্ত") || lower.includes("পিডব্লিউডি")) {
      filters.organization = /pwd/i;
    } else if (lower.includes("পানি উন্নয়ন") || lower.includes("পাউবো")) {
      filters.organization = /bwdb/i;
    } else if (lower.includes("সড়ক ও জনপথ") || lower.includes("সওজ")) {
      filters.organization = /rhd/i;
    } else if (lower.includes("বিদ্যুৎ উন্নয়ন") || lower.includes("পিডিবি")) {
      filters.organization = /bpdb/i;
    } else if (lower.includes("পল্লী বিদ্যুৎ") || lower.includes("আরইবি")) {
      filters.organization = /reb/i;
    }
  }

  const methods = ["otm", "ltm", "rfq", "ostetm", "dp"];
  for (const method of methods) {
    if (lower.includes(method)) { filters.procurementMethod = new RegExp(`^${method}$`, "i"); break; }
  }

  const keywordsMap = {
    "road": ["road", "রাস্তা", "সড়ক"],
    "building": ["building", "ভবন", "বিল্ডিং"],
    "bridge": ["bridge", "ব্রিজ", "সেতু"],
    "computer": ["computer", "কম্পিউটার", "ল্যাপটপ", "laptop"],
    "printing": ["printing", "মুদ্রণ", "প্রিন্টিং"],
    "furniture": ["furniture", "আসবাবপত্র", "ফার্নিচার"],
    "drain": ["drain", "ড্রেন", "ড্রেনেজ"],
    "school": ["school", "স্কুল", "বিদ্যালয়"],
  };
  for (const [englishWord, synonyms] of Object.entries(keywordsMap)) {
    let matched = false;
    for (const syn of synonyms) {
      if (lower.includes(syn)) { matched = true; break; }
    }
    if (matched) { filters.BriefDescriptionofWorks = new RegExp(englishWord, "i"); break; }
  }

  if (Object.keys(filters).length === 0) return null;
  return filters;
};

// ── Builders ─────────────────────────────────────────────────────────────────
const buildDynamicStats = async ({ includeUserMetrics = true } = {}) => {
  let liveTenderCount = 0;
  let latestTendersList = [];
  let jobOrderCount = 0;
  let egpCompanyCount = 0;
  let userCount = 0;
  try {
    const LiveTender = require("../../models/LiveTender");
    liveTenderCount = await LiveTender.countDocuments();
    latestTendersList = await LiveTender.find()
      .select("tenderId organization BriefDescriptionofWorks")
      .sort({ createdAt: -1 })
      .limit(3)
      .lean();
    if (includeUserMetrics) {
      const JobOrder = require("../../models/JobOrder");
      const EgpListedCompany = require("../../models/EgpListedCompany");
      const User = require("../../models/User");
      [jobOrderCount, egpCompanyCount, userCount] = await Promise.all([
        JobOrder.countDocuments(),
        EgpListedCompany.countDocuments(),
        User.countDocuments(),
      ]);
    }
  } catch (err) {
    console.error("Failed to query database metrics for AI context:", err.message);
  }

  const latestLine = latestTendersList.length
    ? latestTendersList.map((t) => `  * Tender ID: ${t.tenderId} | Org: ${t.organization} | Work: ${t.BriefDescriptionofWorks || "N/A"}`).join("\n")
    : "  * No live tenders currently available.";

  const userMetrics = includeUserMetrics
    ? `- Total Job Orders processed/placed by users: ${jobOrderCount}\n- Total EGP Listed Companies registered in the system: ${egpCompanyCount}\n- Total Registered Users on the platform: ${userCount}\n`
    : "";

  return `

## DYNAMIC DATA (REAL-TIME DATABASE METRICS)
- Total Live Tenders currently active on the platform: ${liveTenderCount}
${userMetrics}- Latest 3 active tenders on the platform:
${latestLine}
`;
};

const buildUserContext = async (email) => {
  try {
    const User = require("../../models/User");
    const JobOrder = require("../../models/JobOrder");
    const CompanyMigration = require("../../models/CompanyMigration");
    const LiveTender = require("../../models/LiveTender");

    // NOTE: User.password has no `select: false` in the schema, so we MUST
    // project explicitly to avoid pulling the hash / tokens into memory.
    const userDoc = await User.findOne({ email })
      .select("-password -resetPasswordToken -resetPasswordExpires -refreshTokens")
      .lean();
    const jobOrders = await JobOrder.find({ user: email }).lean();
    const companyMigrations = await CompanyMigration.find({ user: email }).lean();

    const userDistricts = userDoc && userDoc.district ? userDoc.district : [];
    let districtTenderCount = 0;
    if (userDistricts.length > 0) {
      districtTenderCount = await LiveTender.countDocuments({ locationDistrict: { $in: userDistricts } });
    }

    let jobOrdersSummary = "No job orders placed yet.";
    if (jobOrders && jobOrders.length > 0) {
      jobOrdersSummary = jobOrders
        .map((order) => {
          const items = order.jobOrders
            ? order.jobOrders
                .map((item) => `  * Job ID: ${item.jobId} | Service: ${item.serviceName} | Cost: ${item.servicePrice} BDT | Status: ${item.status}`)
                .join("\n")
            : "";
          return `Order ID: ${order.orderId} | Status: ${order.status} | Total: ${order.totalPrice} BDT\n${items}`;
        })
        .join("\n\n");
    }

    let migrationsSummary = "No company registrations/migrations submitted yet.";
    if (companyMigrations && companyMigrations.length > 0) {
      migrationsSummary = companyMigrations
        .map((cm) => `  * Company: ${cm.companyName} | EGP Email: ${cm.egpEmail} | Status: ${cm.isUpToDate ? "Active/Up-to-Date" : "Pending Migration"}`)
        .join("\n");
    }

    const context = `

## CURRENT LOGGED-IN USER SERVICE CONTEXT (USE THIS TO ANSWER USER QUESTIONS DIRECTLY)
- User Name: ${userDoc ? userDoc.name : "N/A"}
- User Email: ${email}
- User Role: ${userDoc ? userDoc.role : "user"}
- Wallet Balance: ${userDoc && userDoc.wallet ? userDoc.wallet.balance : 0} BDT
- Wallet Coins: ${userDoc && userDoc.wallet ? userDoc.wallet.coins : 0} Coins
- Selected Districts in Profile: ${JSON.stringify(userDistricts)}
- Total Live Tenders active matching the User's Selected Districts: ${districtTenderCount} (If asked "amar district onujayi koita tender ache", reply with this number)

### USER'S SUBMITTED JOB ORDERS
${jobOrdersSummary}

### USER'S REGISTERED COMPANIES / MIGRATIONS
${migrationsSummary}
`;
    return { user: userDoc, context };
  } catch (err) {
    console.error("Failed to query user service context for AI:", err.message);
    return { user: null, context: "" };
  }
};

const buildDynamicQueryContext = async (message) => {
  const queryFilters = extractQueryFilters(message);
  if (!queryFilters) return "";
  try {
    const LiveTender = require("../../models/LiveTender");
    const matchedTenders = await LiveTender.find(queryFilters)
      .select("tenderId organization BriefDescriptionofWorks publicationDateTime openingDateTime procurementMethod locationDistrict")
      .sort({ createdAt: -1 })
      .limit(15)
      .lean();

    const matchedCount = await LiveTender.countDocuments(queryFilters);
    const filterDesc = Object.entries(queryFilters).map(([k, v]) => `${k}: ${v.toString()}`).join(", ");

    let redirectUrl = "/dashboard/live-tender?";
    if (queryFilters.locationDistrict) redirectUrl += `district=${queryFilters.locationDistrict}&`;
    if (queryFilters.procurementMethod) redirectUrl += `method=${queryFilters.procurementMethod.toString().replace(/[\^$\/]/g, "")}&`;
    if (queryFilters.organization) redirectUrl += `org=${queryFilters.organization.toString().replace(/[\^$\/]/g, "")}&`;
    redirectUrl = redirectUrl.replace(/[&?]$/, "");

    return `

## DYNAMIC CUSTOM TENDER DATABASE QUERY (FILTERS: ${filterDesc})
The system detected that the user is filtering active tenders in the database by specific parameters. Here are the exact database matching results:
- Total matching live tenders in database: ${matchedCount}
- Matching Tenders List (Max 15 displayed):
${
  matchedTenders.length > 0
    ? matchedTenders.map((t, index) => `${index + 1}. Tender ID: ${t.tenderId} | Org: ${t.organization} | Method: ${t.procurementMethod || "N/A"} | District: ${t.locationDistrict || "N/A"} | Work Description: ${t.BriefDescriptionofWorks || "N/A"} | Opening Date: ${t.openingDateTime || "N/A"}`).join("\n")
    : "  * No active live tenders match these query filters in the database."
}

## RESPONSE RULE FOR CUSTOM QUERY
- You MUST answer questions about this filter using the exact database count (${matchedCount} tenders) and the specific tender records listed above.
- NEVER invent or make up other tender IDs.
- If the total count is greater than 15, list the 15 tenders shown above and provide a click-to-navigate action link button so the user can view the full list with pre-applied filters: [সকল ফিল্টার করা টেন্ডার দেখুন](${redirectUrl}).
`;
  } catch (err) {
    console.error("Failed to execute dynamic custom query:", err.message);
    return "";
  }
};

const buildSpecificTenderContext = async (message) => {
  const tenderIdMatch = message.match(/\b\d{6,7}\b/);
  const objectIdMatch = message.match(/\b[0-9a-fA-F]{24}\b/);
  if (!tenderIdMatch && !objectIdMatch) return "";
  try {
    const Tender = require("../../models/Tender");
    const LiveTender = require("../../models/LiveTender");
    let tenderDoc = null;

    if (tenderIdMatch) {
      const requestedTenderId = Number(tenderIdMatch[0]);
      tenderDoc = await Tender.findOne({ tenderId: requestedTenderId }).lean();
      if (!tenderDoc) tenderDoc = await LiveTender.findOne({ tenderId: requestedTenderId }).lean();
    } else if (objectIdMatch) {
      const mongoose = require("mongoose");
      const requestedId = new mongoose.Types.ObjectId(objectIdMatch[0]);
      tenderDoc = await Tender.findById(requestedId).lean();
      if (!tenderDoc) tenderDoc = await LiveTender.findById(requestedId).lean();
    }

    if (!tenderDoc) return "";

    return `

## CURRENT USER TENDER LOOKUP CONTEXT (TENDER ID: ${tenderDoc.tenderId || "N/A"} / Database _id: ${tenderDoc._id})
The user is asking about this specific tender. Here is the complete data for this tender from the database:
- Tender ID: ${tenderDoc.tenderId || "N/A"}
- Database Object ID (_id): ${tenderDoc._id}
- Ministry: ${tenderDoc.ministry || "N/A"}
- Division: ${tenderDoc.division || "N/A"}
- Organization: ${tenderDoc.organization || "N/A"}
- Procuring Entity: ${tenderDoc.procuringEntityName || tenderDoc.organization || "N/A"}
- District: ${tenderDoc.locationDistrict || "N/A"}
- Project Code/Name: ${tenderDoc.ProjectName || "N/A"}
- Category: ${tenderDoc.tenderCategory || "N/A"}
- Selected Subcategory: ${tenderDoc.selectedTenderCategory || "N/A"}
- Description of Works: ${tenderDoc.descriptionOfWorks || tenderDoc.BriefDescriptionofWorks || "N/A"}
- Estimated Cost: ${tenderDoc.estimatedCost || "N/A"}
- Document Price: ${tenderDoc.documentPrice || "N/A"}
- Publication Date: ${tenderDoc.publicationDateTime || "N/A"}
- Last Selling Date: ${tenderDoc.documentLastSelling || "N/A"}
- Opening Date: ${tenderDoc.openingDateTime || "N/A"}
- Procurement Method: ${tenderDoc.procurementMethod || "N/A"}
- Budget Type: ${tenderDoc.budgetType || "N/A"}
- JVCA eligibility: ${tenderDoc.jvca || "N/A"}
- Turnover Amount: ${tenderDoc.turnoverAmount || "N/A"}
- Liquid Assets: ${tenderDoc.liquidAssets || "N/A"}
- Tender Capacity: ${tenderDoc.tenderCapacity || "N/A"}
- Similar Nature Work: ${tenderDoc.similarNatureWork || "N/A"}
- General Experience required: ${tenderDoc.generalExperience || "N/A"}
- Years of Similar Experience: ${tenderDoc.yearofsimilarexperience || "N/A"}
- Types of Similar Nature: ${tenderDoc.typesOfSimilarNature || "N/A"}
- Eligibility of Tenderer/Document: ${tenderDoc.eligibilityOfTenderDocument || "N/A"}
- Quality Criteria / Eligibility specifications: ${tenderDoc.qualityCriteria || "N/A"}
- Financial Criteria details: ${tenderDoc.financialCriteria || "N/A"}
- Tender Data Sheet (TDS) text details: ${tenderDoc.tds || "N/A"}
`;
  } catch (err) {
    console.error("Failed to query dynamic tender lookup for AI context:", err.message);
    return "";
  }
};

module.exports = {
  buildDynamicStats,
  buildUserContext,
  buildDynamicQueryContext,
  buildSpecificTenderContext,
  extractQueryFilters,
};
