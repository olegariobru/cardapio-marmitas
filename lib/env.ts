export const store = {
  name: process.env.NEXT_PUBLIC_STORE_NAME || "Sua marmitaria",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || "",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
};
export const hasSupabase = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);
export const hasPayments = Boolean(
  hasSupabase && process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.MP_ACCESS_TOKEN && process.env.MP_WEBHOOK_SECRET,
);
