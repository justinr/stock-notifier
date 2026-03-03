import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: { signIn: "/login" },
});

export const config = {
  matcher: ["/", "/api/watchlist/:path*", "/api/alert-settings/:path*"],
};
