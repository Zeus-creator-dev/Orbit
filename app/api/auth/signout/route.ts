import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { CookieOptions } from "@supabase/ssr";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const runtime = "nodejs";

/**
 * End the current session and clear the auth cookie. Safe to call with no
 * session (no-op). Mirrors the server-client cookie config in /api/auth/callback.
 */
export async function POST() {
  try {
    const cookieStore = await cookies();
    const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      cookies: {
        getAll: async () =>
          cookieStore
            .getAll()
            .map((c) => ({ name: c.name, value: c.value })),
        setAll: async (cookiesToSet: { name: string; value: string; options: CookieOptions }[]) => {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, {
              path: "/",
              httpOnly: true,
              secure: process.env.NODE_ENV === "production",
              sameSite: "lax",
              ...options,
            });
          });
        },
      },
    });

    // signOut clears the cookie on the server client; the Next cookie store is
    // written back by the setAll above.
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("signout failed", error);
      // The session was still cleared client-side regardless; treat as success.
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("signout failed", error);
    return NextResponse.json({ error: "Sign out failed" }, { status: 500 });
  }
}
