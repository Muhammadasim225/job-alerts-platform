import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE } from "@/app/api/auth/verify/route";
import { SignInCard } from "@/components/auth/SignInCard";

export const metadata: Metadata = {
  title: "Candidate Sign-in (Passwordless Email OTP)",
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
    <div className="w-full min-h-[calc(100vh-8rem)] flex items-end sm:items-center justify-center sm:px-4 sm:py-10 bg-inverse-surface/20 sm:bg-surface">
      <SignInCard redirectTo={nextPath} />
    </div>
  );
}
