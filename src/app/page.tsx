import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Providers } from "@/components/Providers";
import { Watchlist } from "@/components/Watchlist";

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  return (
    <Providers>
      <div className="min-h-screen">
        <header className="border-b border-slate-800 px-6 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold">Stock Notifier</h1>
          <div className="flex items-center gap-4">
            <span className="text-slate-400 text-sm">{session.user?.email}</span>
            <form action="/api/auth/signout" method="POST">
              <button
                type="submit"
                className="text-slate-400 hover:text-slate-200 text-sm"
              >
                Sign out
              </button>
            </form>
          </div>
        </header>
        <main className="p-6 max-w-6xl mx-auto">
          <Watchlist />
        </main>
      </div>
    </Providers>
  );
}
