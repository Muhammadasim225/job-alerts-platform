import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE } from "@/app/api/auth/verify/route";
import { SignInCard } from "@/components/auth/SignInCard";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

export const metadata: Metadata = {
  title: "Candidate Sign-in (Passwordless Email OTP)",
  description: "Sign in to DeadlineBell with a passwordless email code to manage your job alerts.",
  alternates: { canonical: `${SITE_URL}/signin` },
  robots: { index: false, follow: false },
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const sp = await searchParams;
  const nextPath = sp.next && sp.next.startsWith("/") ? sp.next : "/alerts";

  if (token) {
    redirect(nextPath);
  }

  return (
    <div className="w-full min-h-[calc(100vh-8rem)] flex items-center justify-center sm:px-4 sm:py-10 bg-background">
      <SignInCard redirectTo={nextPath} />
    </div>
  );
}
