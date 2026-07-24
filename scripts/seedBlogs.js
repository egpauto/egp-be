/**
 * One-time blog content seed.
 *
 * Inserts the default category ("টেন্ডার সার্ভিস") and the two original
 * hardcoded posts from Blogs.tsx (converted to Markdown) so the public /blogs
 * page isn't empty after launch. Idempotent — skips anything that already
 * exists.
 *
 *   node scripts/seedBlogs.js
 *
 * Refuses to run when NODE_ENV=production.
 */
require("dotenv").config();
const mongoose = require("mongoose");
const BlogCategory = require("../models/BlogCategory");
const BlogPost = require("../models/BlogPost");

const POSTS = [
  {
    slug: "egp-tender-guide",
    title: "eGP টেন্ডার নোটিশ: কেন আমাদের সার্ভিস আপনার ব্যবসার জন্য অপরিহার্য",
    excerpt:
      "একটি সফল ব্যবসা বা কন্ট্রাক্টরি ফার্মের জন্য সঠিক সময়ে সঠিক তথ্য পাওয়া মানেই অর্ধেক যুদ্ধ জয়। আজ আলোচনা করব কেন 'New Tender Notice' সার্ভিস আপনার ব্যবসায় গেম-চেঞ্জার হতে পারে।",
    body: `একটি সফল ব্যবসা বা কন্ট্রাক্টরি ফার্মের জন্য সঠিক সময়ে সঠিক তথ্য পাওয়া মানেই অর্ধেক যুদ্ধ জয়। বাংলাদেশের প্রেক্ষাপটে সরকারি কেনাকাটা বা প্রকিউরমেন্ট এখন প্রায় পুরোটাই ই-জিপি (eGP) নির্ভর। কিন্তু প্রতিদিন হাজার হাজার টেন্ডারের ভিড়ে আপনার জন্য উপযুক্ত কাজটি খুঁজে বের করা এবং সেটির যাবতীয় আর্থিক মাপকাঠি (Financial Criteria) বিশ্লেষণ করা বেশ সময়সাপেক্ষ ও ক্লান্তিকর।

## ১. কেন আপনার এই সার্ভিস প্রয়োজন?

একজন ঠিকাদার বা ব্যবসায়ীর কাছে সময়ের মূল্য অনেক। বর্তমানে eGP পোর্টালে কোনো টেন্ডার খুঁজতে গেলে আপনাকে ম্যানুয়ালি অনেকগুলো ধাপ পার করতে হয়।

- **বিচ্ছিন্ন তথ্য (Scattered Information):** eGP পোর্টালে একটি টেন্ডার নোটিশ দেখা গেলেও সেটির বিস্তারিত আর্থিক শর্তাবলি জানতে হলে পুরো Tender Document ডাউনলোড করতে হয়।
- **আর্থিক যোগ্যতার অভাব:** কাজের জন্য প্রয়োজনীয় Turnover Amount বা Liquid Asset আপনার না থাকলে সময় ও টাকা — উভয়ই অপচয় হবে।
- **ডেডলাইন মিস করা:** অনেক গুরুত্বপূর্ণ Tender Notice আমাদের চোখ এড়িয়ে যায় কারণ আমরা নির্দিষ্ট ডিস্ট্রিক্ট বা ক্যাটাগরি ফিল্টার করতে পারি না।

> **বাস্তব উদাহরণ:** চট্টগ্রামের একজন প্রথম শ্রেণির ঠিকাদার গত মাসে একটি বড় রাস্তার কাজের টেন্ডার মিস করেছেন, কারণ Last Selling Date পার হয়ে গেছে। আমাদের সার্ভিস ব্যবহার করলে নোটিশটি পাবলিশ হওয়ার সাথে সাথেই অ্যালার্ট চলে যেত।

## ২. আমরা কী প্রদান করি?

আমাদের সার্ভিসটি মূলত একটি "One-stop eGP Information Hub"। প্রতিটি টেন্ডারের একটি পূর্ণাঙ্গ ব্যবচ্ছেদ আপনার সামনে তুলে ধরি:

- **সমন্বিত তথ্য:** eGP-র Tender Notice-এর সাথে Tender Data Sheet (TDS) থেকে প্রাপ্ত গুরুত্বপূর্ণ ডেটার সংমিশ্রণ।
- **আর্থিক মাপকাঠি (Financial Criteria):** Estimated Cost, Tender Security, Turnover Amount, Liquid Assets এবং Tender Capacity।
- **গুরুত্বপূর্ণ তারিখসমূহ:** Publication Date, Last Selling Date এবং Opening Date — সব এক জায়গায়।

## ৩. অন্যান্য প্ল্যাটফর্মে কী পাওয়া যায়?

বাজারে অনেক প্ল্যাটফর্ম আছে। নিচের টেবিলটি আপনাকে পার্থক্য বুঝতে সাহায্য করবে:

| ফিচারের তুলনা | সাধারণ পত্রিকা | অফিসিয়াল eGP পোর্টাল | আমাদের সার্ভিস |
| --- | --- | --- | --- |
| সব নোটিশ একত্রে | না | হ্যাঁ (খোঁজা কঠিন) | হ্যাঁ (সম্পূর্ণ অটোমেটেড) |
| Financial Criteria | নেই | ডকুমেন্ট ডাউনলোড করতে হয় | এক ক্লিকে দৃশ্যমান |
| স্মার্ট ফিল্টারিং | সম্ভব নয় | সীমিত | Advanced |
| Alert System | নেই | নেই | Email & Dashboard Alerts |

## ৪. আমরা কীভাবে এটি প্রদান করি?

আমাদের কাজের প্রক্রিয়া স্বচ্ছ এবং আধুনিক প্রযুক্তিনির্ভর:

1. **রিয়েল-টাইম ডেটা কালেকশন:** সরাসরি eGP সিস্টেম থেকে ডেটা সংগ্রহ।
2. **AI চালিত বিশ্লেষণ:** টেন্ডার নোটিশ ও TDS থেকে আর্থিক ডেটা আলাদা করা।
3. **ইউজার-ফ্রেন্ডলি ড্যাশবোর্ড:** Estimated Price রেঞ্জ সেট করে শুধু প্রাসঙ্গিক কাজ দেখা।
4. **নিরাপত্তা ও গোপনীয়তা:** আপনার সার্চ হিস্ট্রি সুরক্ষিত।`,
  },
  {
    slug: "tender-auto-submission-in-egp",
    title: "eGP-তে LTM/OTM টেন্ডার অটো সাবমিশন: সময় সাশ্রয়ের সেরা সমাধান",
    excerpt:
      "ই-জিপি সিস্টেমে টেন্ডার জমা দেওয়া মানেই অনেকগুলো ধাপের জটিল প্রক্রিয়া। আমাদের অটোমেশন কীভাবে এই ক্লান্তিকর অভিজ্ঞতাকে সহজ করে তুলবে তা নিয়ে আলোচনা।",
    body: `বাংলাদেশে বর্তমানে সরকারি কেনাকাটার প্রধান মাধ্যম হলো ই-জিপি (eGP) পোর্টাল। কিন্তু এই পোর্টালে টেন্ডার সাবমিট করা একজন ঠিকাদারের জন্য বেশ চ্যালেঞ্জিং — বিশেষ করে LTM ও OTM টেন্ডারের ক্ষেত্রে।

## ১. কেন আপনার এই সার্ভিস প্রয়োজন?

একজন ঠিকাদার বা প্রকিউরমেন্ট প্রফেশনাল হিসেবে আপনি নিশ্চয়ই নিচের সমস্যাগুলোর সম্মুখীন হয়েছেন:

- **রাত জাগা ও শারীরিক ক্লান্তি:** eGP সার্ভারের ধীরগতি এড়াতে অনেককে গভীর রাত পর্যন্ত জেগে থাকতে হয়।
- **ম্যানুয়াল এন্ট্রিতে ভুলের ঝুঁকি:** শত শত টেন্ডারে ম্যানুয়ালি তথ্য টাইপ করা ঝুঁকিপূর্ণ — একটি সংখ্যা এদিক-সেদিক হলে টেন্ডার Rejected হতে পারে।
- **সময়ের অপচয়:** একেকটি টেন্ডার ম্যানুয়ালি পূরণ করতে ২০-৩০ মিনিট লাগে। ৫০টি LTM টেন্ডার হাতে থাকলে পুরো দিন পার হয়ে যায়।
- **ডেডলাইন মিস করা:** একসাথে অনেক টেন্ডার ড্রপ করতে গিয়ে সার্ভার জ্যামে কিছু টেন্ডার জমাই যায় না।

> **বাস্তব উদাহরণ:** ধরুন আপনি একসাথে ৩০টি LTM টেন্ডার ড্রপ করছেন এবং ১৫ নম্বরে এসে ভুল রেট ইনপুট দিয়েছেন দেখলেন। আমাদের অটো সাবমিশন সফটওয়্যার এই পুরো ঝামেলা থেকে মুক্তি দেয়।

## ২. আমরা কী প্রদান করি?

আমাদের সার্ভিসটি একটি অত্যাধুনিক অটোমেশন টুল, যা eGP পোর্টালে আপনার হয়ে কাজ করে:

- **সম্পূর্ণ অটোমেশন (End-to-End):** Agree বাটন থেকে শুরু করে ফর্ম ফিল-আপ, BOQ Rate Signing এবং Encryption — সবই স্বয়ংক্রিয়।
- **একসাথে ১০০+ টেন্ডার সাবমিশন:** একসাথে ১০০টির বেশি টেন্ডার আইডি সেট করে কমান্ড দিন।
- **অত্যন্ত দ্রুতগতি:** মাত্র ৩-৫ মিনিটে প্রতিটি টেন্ডার সম্পন্ন।
- **ক্রস-প্ল্যাটফর্ম সাপোর্ট:** PC/Laptop অথবা মোবাইল অ্যাপস — যেকোনো জায়গা থেকে।

## উপসংহার

eGP অটো সাবমিশন আপনার সময় বাঁচায় এবং প্রতিটি সাবমিশন করে তোলে শতভাগ নিখুঁত ও প্রফেশনাল। আজই টুলটি ব্যবহার করে দেখুন।`,
  },
];

async function run() {
  if (process.env.NODE_ENV === "production") {
    console.log("Aborting: refusing to seed in production.");
    process.exit(0);
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is required");

  await mongoose.connect(uri);
  console.log("Connected → seeding blog content");

  let category = await BlogCategory.findOne({ slug: "tender-service" });
  if (!category) {
    category = await BlogCategory.create({
      name: "টেন্ডার সার্ভিস",
      slug: "tender-service",
      order: 0,
      isActive: true,
    });
    console.log("Created category: টেন্ডার সার্ভিস");
  } else {
    console.log("Category already exists, reusing.");
  }

  for (const p of POSTS) {
    const existing = await BlogPost.findOne({ slug: p.slug });
    if (existing) {
      console.log(`Skip (exists): ${p.slug}`);
      continue;
    }
    await BlogPost.create({
      ...p,
      category: category._id,
      status: "published",
      author: "eTender BD",
      publishedAt: new Date(),
    });
    console.log(`Inserted: ${p.slug}`);
  }

  await mongoose.disconnect();
  console.log("Done.");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
