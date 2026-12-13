import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="max-w-md animate-rise text-center">
        <p className="font-mono text-xs tabular-nums tracking-widest text-ink-faint">
          404
        </p>
        <h1 className="mt-4 font-display text-3xl tracking-tight text-ink">
          Page not found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
          This page doesn&apos;t exist or has moved.
        </p>
        <Link
          href="/"
          className="mt-8 inline-block text-sm text-forest underline underline-offset-2"
        >
          Go to home
        </Link>
      </div>
    </div>
  );
}
