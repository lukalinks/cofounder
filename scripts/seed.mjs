/**
 * Seed script — creates a handful of demo founders so the discovery feed
 * isn't empty while you try the app locally.
 *
 * Usage:
 *   1. Add SUPABASE_SERVICE_ROLE_KEY to your .env.local (Project Settings -> API)
 *   2. Run: node --env-file=.env.local scripts/seed.mjs
 *
 * The service role key bypasses RLS, so ONLY use it locally / server-side.
 * Every demo user is created with the password: password123
 */
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in your environment."
  );
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const DEMO = [
  {
    email: "ada@cofoundr.dev",
    full_name: "Ada Chen",
    headline: "Ex-Stripe engineer building fintech infra",
    bio: "I love turning gnarly backend problems into clean APIs. Looking for a business-minded cofounder who can sell and fundraise while I build.",
    role: "Technical",
    location: "San Francisco, CA",
    commitment: "Full-time",
    stage: "Prototype",
    skills: ["Backend", "DevOps", "AI/ML"],
    industries: ["Fintech", "Developer Tools"],
    looking_for: ["Business cofounder", "CEO"],
  },
  {
    email: "marcus@cofoundr.dev",
    full_name: "Marcus Reid",
    headline: "2x founder, growth & GTM",
    bio: "Sold my last company (edtech) in 2023. I do sales, marketing, and fundraising. Need a technical partner to build the next thing with.",
    role: "Business",
    location: "New York, NY",
    commitment: "Full-time",
    stage: "Idea",
    skills: ["Sales", "Growth", "Fundraising"],
    industries: ["SaaS", "Edtech"],
    looking_for: ["Technical cofounder", "CTO"],
  },
  {
    email: "priya@cofoundr.dev",
    full_name: "Priya Nair",
    headline: "Product designer turned PM",
    bio: "I care deeply about UX and shipping fast. Prototyping a healthtech app and want an engineer + operator to make it real.",
    role: "Product",
    location: "Remote",
    commitment: "Nights & weekends",
    stage: "MVP",
    skills: ["Product Management", "UX/UI Design", "Community"],
    industries: ["Healthtech", "Consumer"],
    looking_for: ["Technical cofounder"],
  },
  {
    email: "diego@cofoundr.dev",
    full_name: "Diego Alvarez",
    headline: "Full-stack dev, climate obsessed",
    bio: "React + Node + a bit of ML. Want to work on climate tech with someone who has domain expertise or strong commercial instincts.",
    role: "Technical",
    location: "Austin, TX",
    commitment: "Full-time",
    stage: "Idea",
    skills: ["Frontend", "Backend", "Mobile"],
    industries: ["Climate", "Hardware"],
    looking_for: ["Business cofounder", "Product cofounder"],
  },
  {
    email: "hana@cofoundr.dev",
    full_name: "Hana Kim",
    headline: "Operator & finance lead",
    bio: "Ran ops at a Series B marketplace. Great with numbers, hiring, and process. Looking to co-found something in commerce or logistics.",
    role: "Business",
    location: "Seattle, WA",
    commitment: "Part-time",
    stage: "Idea",
    skills: ["Operations", "Finance", "Marketing"],
    industries: ["Marketplace", "E-commerce"],
    looking_for: ["Technical cofounder"],
  },
  {
    email: "sam@cofoundr.dev",
    full_name: "Sam Okafor",
    headline: "AI engineer, ex-research lab",
    bio: "Deep in LLMs and applied ML. I want to build an AI product with real users, paired with someone who knows go-to-market cold.",
    role: "Technical",
    location: "London, UK",
    commitment: "Full-time",
    stage: "Prototype",
    skills: ["AI/ML", "Data", "Backend"],
    industries: ["AI", "SaaS"],
    looking_for: ["Business cofounder", "Growth"],
  },
];

async function run() {
  for (const d of DEMO) {
    const { data: created, error: createErr } =
      await supabase.auth.admin.createUser({
        email: d.email,
        password: "password123",
        email_confirm: true,
        user_metadata: { full_name: d.full_name },
      });

    let userId = created?.user?.id;

    if (createErr) {
      // Likely already exists — look it up so the script is re-runnable.
      const { data: list } = await supabase.auth.admin.listUsers();
      userId = list?.users?.find((u) => u.email === d.email)?.id;
      if (!userId) {
        console.error(`Failed for ${d.email}:`, createErr.message);
        continue;
      }
    }

    const { error: profErr } = await supabase
      .from("profiles")
      .update({
        full_name: d.full_name,
        headline: d.headline,
        bio: d.bio,
        role: d.role,
        location: d.location,
        commitment: d.commitment,
        stage: d.stage,
        skills: d.skills,
        industries: d.industries,
        looking_for: d.looking_for,
        is_onboarded: true,
      })
      .eq("id", userId);

    if (profErr) {
      console.error(`Profile update failed for ${d.email}:`, profErr.message);
    } else {
      console.log(`Seeded ${d.full_name} (${d.email})`);
    }
  }
  console.log("\nDone. Log in with any demo email + password: password123");
}

run().then(() => process.exit(0));
