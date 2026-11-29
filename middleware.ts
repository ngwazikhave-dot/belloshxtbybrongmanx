import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { orderCookieNameEdge, verifyOrderCookieEdge } from "@/lib/order-token-edge";

function missingConfig() {
  return !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const publicAdminRoutes = ["/admin/login", "/admin/forgot-password", "/admin/auth/callback"];

  if (pathname.startsWith("/admin") && !publicAdminRoutes.includes(pathname)) {
    if (missingConfig()) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }

    const response = NextResponse.next({ request });
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            for (const { name, value, options } of cookiesToSet) {
              request.cookies.set(name, value);
              response.cookies.set(name, value, options);
            }
          },
        },
      },
    );

    const { data: userData, error } = await supabase.auth.getUser();
    if (error || !userData.user) {
      const destination = pathname === "/admin/reset-password" ? "/admin/login?recovery=invalid" : "/admin/login";
      return NextResponse.redirect(new URL(destination, request.url));
    }

    const { data: profile } = await supabase
      .from("admin_profiles")
      .select("is_active,role")
      .eq("auth_user_id", userData.user.id)
      .maybeSingle();

    if (!profile?.is_active || (profile.role !== "owner" && profile.role !== "manager")) {
      const destination = pathname === "/admin/reset-password" ? "/admin/login?recovery=invalid" : "/admin/login";
      return NextResponse.redirect(new URL(destination, request.url));
    }

    return response;
  }

  if (pathname.startsWith("/order/")) {
    const rawOrderNumber = pathname.split("/")[2] ?? "";
    let orderNumber = rawOrderNumber;
    try {
      orderNumber = decodeURIComponent(rawOrderNumber);
    } catch {
      return NextResponse.rewrite(new URL("/404", request.url), { status: 404 });
    }
    const orderCookie = request.cookies.get(orderCookieNameEdge(orderNumber))?.value;

    // The confirmation page is private to the browser that placed the order.
    if (!(await verifyOrderCookieEdge(orderNumber, orderCookie))) {
      return NextResponse.rewrite(new URL("/404", request.url), { status: 404 });
    }
  }

  return NextResponse.next();
}

// Next 16.4 still registers this convention; the newer proxy.ts file name
// was not picked up by the Turbopack production build (empty middleware manifest).
export const config = {
  matcher: ["/admin/:path*", "/order/:path*"],
};
