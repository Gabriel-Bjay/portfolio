import type { Metadata } from "next";
import { DashboardApp } from "@/features/dashboard/DashboardApp";

export const metadata: Metadata = {
  title: "Sales Dashboard: live demo",
  description:
    "Upload a CSV or Excel sales export and get charts, a forecast and plain-English insights. Everything runs in your browser.",
};

export default function DashboardPage() {
  return (
    <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
      <DashboardApp />
    </main>
  );
}
