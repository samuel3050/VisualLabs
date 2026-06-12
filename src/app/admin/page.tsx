import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdminDashboard from "@/components/admin/AdminDashboard";

export default function AdminPage() {
  const cookieStore = cookies();
  const authenticated = cookieStore.get("admin-auth")?.value === "true";

  if (!authenticated) {
    redirect("/admin/login");
  }

  return <AdminDashboard />;
}
