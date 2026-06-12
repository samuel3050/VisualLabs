import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "VISUALLABS Admin",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-bg text-white">
      {children}
    </div>
  );
}
