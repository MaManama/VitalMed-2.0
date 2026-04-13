import { NextResponse } from "next/server";
import { clearPortalSession } from "@/lib/auth/session";
import { env } from "@/lib/env";

export async function POST() {
  await clearPortalSession();
  return NextResponse.redirect(new URL("/profesionales/acceso", env.appUrl), 303);
}
