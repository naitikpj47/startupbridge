"use client";

import Link from "next/link";
import { useEffect } from "react";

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
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="max-w-md animate-rise text-center">
        <h1 className="font-display text-3xl tracking-tight text-ink">
          Something went wrong
        </h1>
        <div className="mt-8 flex items-center justify-center gap-4">
          <button
            onClick={reset}
            className="bg-forest px-5 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-forest-deep"
          >
            Try again
          </button>
          <Link
            href="/"
            className="text-sm text-ink-secondary underline-offset-2 hover:text-ink hover:underline"
          >
            Start over
          </Link>
        </div>
      </div>
    </div>
  );
}
