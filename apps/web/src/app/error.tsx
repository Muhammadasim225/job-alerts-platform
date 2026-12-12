"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="w-full max-w-[1140px] mx-auto px-4 md:px-8 py-10 flex flex-col gap-4">
      <h1 className="text-[24px] md:text-[30px] font-bold text-ink tracking-tight">
        Kuch masla aa gaya
      </h1>
      <p className="text-[16px] text-on-surface-variant leading-relaxed max-w-prose">
        Is waqt listings load nahi ho sakeen. Yeh khali feed nahi hai — server
        se rabta nahi ho saka. Thodi dair baad dobara koshish karein.
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={reset}
          className="min-h-[44px] px-4 rounded-lg bg-primary hover:bg-ink text-on-primary text-[14px] font-semibold cursor-pointer transition-colors"
        >
          Dobara Koshish Karein
        </button>
        <Link
          href="/"
          className="min-h-[44px] px-4 rounded-lg border border-primary text-primary text-[14px] font-semibold inline-flex items-center hover:bg-fresh-bg transition-colors"
        >
          Home Par Jayein
        </Link>
      </div>
    </div>
  );
}
