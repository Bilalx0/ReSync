import { auth } from "@/lib/auth";

export default auth((req) => {
  // req.auth contains the session information
});

export const config = {
  matcher: ["/dashboard/:path*", "/api/reconcile/:path*"],
};