import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth.js";
import { connectDB } from "@/lib/db.js";
import { User } from "@/models/User.js";
import Link from "next/link";
import DashboardSidebar from "./sidebar";
import "./dashboard.css";

export default async function DashboardLayout({ children }) {
  const session = await getSession();

  if (!session) {
    redirect("/?login=1");
  }

  if (session.role !== "alumni") {
    redirect("/");
  }

  await connectDB();

  const user = await User.findById(session.id).select("-passwordHash").lean();

  if (!user) {
    redirect("/?login=1");
  }

  return (
    <div className="dashboard-layout">
      <header className="dashboard-header">
        <Link href="/" className="header-brand">
          4A Pantnagar
        </Link>
        <div className="header-user">
          <span className="user-name">{user.name}</span>
          <form action="/api/auth/logout" method="POST">
            <button type="submit" className="btn btn-secondary logout-btn">
              Logout
            </button>
          </form>
        </div>
      </header>

      <div className="dashboard-container">
        <DashboardSidebar userName={user.name} />
        <main className="dashboard-main" role="main">
          {children}
        </main>
      </div>
    </div>
  );
}