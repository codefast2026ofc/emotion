import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createCustomerSession, CUSTOMER_COOKIE, ensureCustomerTables } from "@/lib/customer-auth";

interface GoogleTokenResponse { access_token?: string }
interface GoogleProfile { sub?: string; email?: string; email_verified?: boolean }

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const store = await cookies();
  const expectedState = store.get("emotion_google_oauth_state")?.value;
  const fail = (reason: string) => NextResponse.redirect(new URL(`/pedidos?auth=${reason}`, request.url));
  if (!code || !state || !expectedState || state !== expectedState) return fail("google-invalid");
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) return fail("google-setup");
  const callback = `${process.env.NEXT_PUBLIC_SITE_URL || "https://emotionbr.com"}/api/customer-auth/google/callback`;
  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: callback, grant_type: "authorization_code" }),
    });
    if (!tokenResponse.ok) return fail("google-error");
    const token = await tokenResponse.json() as GoogleTokenResponse;
    if (!token.access_token) return fail("google-error");
    const profileResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", { headers: { Authorization: `Bearer ${token.access_token}` } });
    if (!profileResponse.ok) return fail("google-error");
    const profile = await profileResponse.json() as GoogleProfile;
    if (!profile.email || !profile.sub || !profile.email_verified) return fail("google-unverified");
    const email = profile.email.toLowerCase();
    const pool = await ensureCustomerTables();
    await pool.query(
      `INSERT INTO emotion_customers (email, google_sub, email_verified_at) VALUES ($1, $2, NOW())
       ON CONFLICT (email) DO UPDATE SET google_sub = EXCLUDED.google_sub, email_verified_at = COALESCE(emotion_customers.email_verified_at, NOW())`,
      [email, profile.sub]
    );
    const response = NextResponse.redirect(new URL("/pedidos", request.url));
    response.cookies.set(CUSTOMER_COOKIE, createCustomerSession(email), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
    response.cookies.set("emotion_google_oauth_state", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
    return response;
  } catch {
    return fail("google-error");
  }
}
