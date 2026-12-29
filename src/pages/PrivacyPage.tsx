import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { SeoHead } from "@/components/seo/SeoHead";

export function PrivacyPage() {
  return (
    <>
      <SeoHead
        metadata={{
          title: "Privacy — Zero-Upload Local Processing | Uploadless",
          description:
            "How Uploadless keeps your files private: every PDF, image, archive, crypto, and data tool executes locally in your browser with zero file uploads.",
          keywords: ["Uploadless privacy", "zero upload tools", "client-side privacy", "offline browser tools"],
          path: "/privacy",
        }}
      />

      <div className="mx-auto max-w-4xl px-5 pb-20 pt-10 sm:px-8 sm:pb-28 sm:pt-14 lg:px-10">
        <header className="border-b border-[var(--color-border-primary)] pb-10">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--color-sage)]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Privacy Architecture
          </p>
          <h1 className="home-hero-serif mt-4 text-balance text-4xl font-medium leading-[1.04] tracking-[-0.025em] text-[var(--color-text-primary)] sm:text-5xl">
            Your files never leave{" "}
            <em className="italic text-[var(--color-accent-brand)]">your device.</em>
          </h1>
          <p className="mt-4 max-w-2xl text-pretty text-[15px] leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
            Uploadless is built around a simple technical guarantee: there is no upload server to trust.
            Every document, photo, archive, hash, and token is processed directly inside your browser tab.
          </p>
        </header>

        <div className="divide-y divide-[var(--color-border-primary)]">
          <section className="py-8">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-brand)]">
              01 · File Processing
            </h2>
            <p className="mt-3 text-[15px] leading-[1.78] text-[var(--color-text-secondary)]">
              PDFs, images, ZIP archives, video, audio, and CSV/JSON exports are processed in memory using
              browser-native APIs (HTML Canvas, Web Crypto, Web Workers, and WebAssembly). Closing the tab
              clears the working memory automatically.
            </p>
          </section>

          <section className="py-8">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-brand)]">
              02 · Network Requests
            </h2>
            <p className="mt-3 text-[15px] leading-[1.78] text-[var(--color-text-secondary)]">
              The only tool that makes a live external data request is the{" "}
              <Link to="/tool/currency-converter" className="text-[var(--color-text-primary)] underline underline-offset-4">
                Currency Converter
              </Link>{" "}
              (fetching public exchange rates from <code className="font-mono text-xs">open.er-api.com</code>).
              All other tools work completely offline once loaded by the service worker.
            </p>
          </section>

          <section className="py-8">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-brand)]">
              03 · Local Browser Storage
            </h2>
            <p className="mt-3 text-[15px] leading-[1.78] text-[var(--color-text-secondary)]">
              Uploadless stores only lightweight UI preferences in your browser’s{" "}
              <code className="font-mono text-xs">localStorage</code>: your light/dark theme choice,
              pinned &amp; recently opened tool IDs, and whether you dismissed the PWA install prompt.
            </p>
          </section>

          <section className="py-8">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-brand)]">
              04 · Zero Accounts
            </h2>
            <p className="mt-3 text-[15px] leading-[1.78] text-[var(--color-text-secondary)]">
              No sign-up, no login wall, no file retention policy because no files are ever retained on a server.
            </p>
          </section>
        </div>

        <div className="mt-6 flex flex-wrap gap-4 border-t border-[var(--color-border-primary)] pt-8">
          <Link
            to="/tools"
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-[var(--color-accent-brand)] px-5 text-xs font-semibold text-white"
          >
            Browse all tools
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/about"
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-5 text-xs font-semibold text-[var(--color-text-primary)]"
          >
            About Uploadless
          </Link>
        </div>
      </div>
    </>
  );
}
