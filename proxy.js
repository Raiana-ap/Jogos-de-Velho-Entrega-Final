import { NextResponse } from "next/server";
import { log } from "@/lib/logger";

export function proxy(request) {
  log.info(`${request.method} ${request.nextUrl.pathname}${request.nextUrl.search}`);
  return NextResponse.next();
}

export const config = {
  matcher: "/api/:path*",
};
