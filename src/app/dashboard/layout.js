import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

async function AuthGate({ children }) {
  const user = await getCurrentUser();
  if (!user?.userId) {
    redirect("/login");
  }
  return children;
}

export default function DashboardLayout({ children }) {
  return (
    <Suspense fallback={null}>
      <AuthGate>{children}</AuthGate>
    </Suspense>
  );
}
