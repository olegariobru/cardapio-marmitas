import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Só renova o cookie de sessão. A autorização é feita em requireAdmin().
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return response;
  const db = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach((c) => request.cookies.set(c.name, c.value));
        response = NextResponse.next({ request });
        list.forEach((c) => response.cookies.set(c.name, c.value, c.options));
      },
    },
  });
  await db.auth.getUser();
  return response;
}
export const config = { matcher: ["/admin/:path*"] };
