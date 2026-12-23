import { createServerClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export async function GET(request: NextRequest) {
  const { searchParams, pathname } = new URL(request.url);
  const code = searchParams.get("code");

  const cookieStore = await cookies();

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookieStorage: {
      getItem: (name) => cookieStore.get(name)?.value,
      setItem: (name, value) => {
        cookieStore.set(name, value, { path: "/", httpOnly: true, secure: process.env.NODE_ENV === "production" });
      },
      removeItem: (name) => {
        cookieStore.set(name, "", { path: "/", expires: new Date(0) });
      },
    },
  });

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      console.error("Auth callback error:", error);
      return NextResponse.redirect(new URL("/sign-in?error=OAuthFailed", request.url));
    }
  }

  // Redirect to onboarding or home
  const redirectTo = searchParams.get("redirectTo") || "/onboarding";
  return NextResponse.redirect(new URL(redirectTo, request.url));
}