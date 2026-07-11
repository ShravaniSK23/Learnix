import { auth } from "@/auth";
import { AppNavbar } from "@/components/app-navbar";
import { redirect } from "next/navigation";

export default async function AuthenticatedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const userLabel = session.user.name || session.user.email || "Account";

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-zinc-950">
      <AppNavbar userLabel={userLabel} />
      <main className="flex-1">{children}</main>
    </div>
  );
}
