import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Check, Link2 } from "lucide-react";
import { SeoHead } from "@/components/seo/SeoHead";
import { getPublishedBlogPostBySlug, publishedBlogPosts } from "@/data/blogPosts";
import { buildBlogPostSeo, buildNotFoundSeo } from "@/lib/seo";

function toSectionId(heading: string, index: number): string {
  const slug = heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return slug || `section-${index + 1}`;
}

export function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const post = slug ? getPublishedBlogPostBySlug(slug) : undefined;
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  const otherPosts = useMemo(
    () => publishedBlogPosts.filter((item) => item.slug !== slug).slice(0, 3),
    [slug],
  );

  useEffect(() => {
    function handleScroll() {
      const doc = document.documentElement;
      const scrollTop = doc.scrollTop || document.body.scrollTop;
      const maxScroll = doc.scrollHeight - doc.clientHeight;
      if (maxScroll <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100)));
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [slug]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [slug]);

  function handleCopyLink() {
    if (typeof window === "undefined" || !navigator.clipboard) return;
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    });
  }

  if (!post) {
    return (
      <>
        <SeoHead metadata={buildNotFoundSeo(`/blog/${slug ?? ""}`)} />

        <div className="mx-auto max-w-3xl px-5 py-24 text-center sm:px-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
            404 · Not Found
          </p>
          <h1 className="home-hero-serif mt-3 text-4xl font-medium text-[var(--color-text-primary)]">
            Note not found
          </h1>
          <p className="mt-3 text-sm text-[var(--color-text-secondary)]">
            This article may have moved or is no longer published.
          </p>
          <Link
            to="/blog"
            className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-text-primary)] transition-colors hover:text-[var(--color-accent-brand)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Notes
          </Link>
        </div>
      </>
    );
  }

  const seoMetadata = buildBlogPostSeo(post);

  return (
    <>
      <SeoHead metadata={seoMetadata} />

      {/* Subtle reading progress hairline */}
      <div
        aria-hidden="true"
        className="fixed inset-x-0 top-16 z-30 h-[2px] bg-transparent"
      >
        <div
          className="h-full bg-[var(--color-accent-brand)] transition-[width] duration-100 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <article className="mx-auto max-w-6xl px-5 pb-20 pt-10 sm:px-8 sm:pb-28 sm:pt-14 lg:px-10">
        {/* Back link + share */}
        <div className="mx-auto flex max-w-[44rem] items-center justify-between gap-4 xl:mx-0 xl:max-w-none">
          <Link
            to="/blog"
            className="group inline-flex items-center gap-2 text-xs font-semibold text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-accent-brand)]"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
            All notes
          </Link>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-border-hover)] hover:text-[var(--color-text-primary)]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[var(--color-sage)]" />
                Copied link
              </>
            ) : (
              <>
                <Link2 className="h-3.5 w-3.5" />
                Share
              </>
            )}
          </button>
        </div>

        {/* Main reading layout: centered essay + optional sticky contents rail on xl */}
        <div className="mt-10 grid grid-cols-1 gap-12 xl:grid-cols-[14rem_minmax(0,44rem)] xl:justify-between xl:gap-16">
          {/* Sticky Table of Contents (desktop xl) */}
          <aside className="hidden xl:block">
            <div className="sticky top-28">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
                In this note
              </p>
              <nav aria-label="Article sections" className="mt-4">
                <ul className="space-y-2.5 border-l border-[var(--color-border-primary)] pl-4">
                  {post.sections.map((section, index) => {
                    const id = toSectionId(section.heading, index);
                    return (
                      <li key={id}>
                        <a
                          href={`#${id}`}
                          className="group flex items-baseline gap-2 text-[13px] leading-snug text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text-primary)]"
                        >
                          <span className="font-mono text-[10px] text-[var(--color-accent-brand)]/80">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="line-clamp-2">{section.heading}</span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>
          </aside>

          {/* Essay column */}
          <div className="mx-auto w-full max-w-[44rem] xl:mx-0">
            {/* Article Masthead */}
            <header>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
                <span className="text-[var(--color-accent-brand)]">
                  {post.publishedAt}
                </span>
                <span aria-hidden="true">·</span>
                <span>{post.readingMinutes} min read</span>
                <span aria-hidden="true">·</span>
                <span>{post.author}</span>
                {post.updatedAt ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Updated {post.updatedAt}</span>
                  </>
                ) : null}
              </div>

              <h1 className="home-hero-serif mt-5 text-balance text-[2.35rem] font-medium leading-[1.08] tracking-[-0.02em] text-[var(--color-text-primary)] sm:text-5xl">
                {post.title}
              </h1>

              <p className="mt-5 text-pretty text-base leading-[1.7] text-[var(--color-text-secondary)] sm:text-[18px]">
                {post.description}
              </p>

              {post.tags.length > 0 ? (
                <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[11px] text-[var(--color-text-muted)]">
                  {post.tags.map((tag) => (
                    <span key={tag}>#{tag}</span>
                  ))}
                </div>
              ) : null}
            </header>

            <hr className="my-10 border-[var(--color-border-primary)] sm:my-12" />

            {/* Open, borderless editorial prose */}
            <div className="space-y-12 sm:space-y-14">
              {post.sections.map((section, index) => {
                const id = toSectionId(section.heading, index);
                return (
                  <section key={id} id={id} className="scroll-mt-24">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-xs font-medium text-[var(--color-accent-brand)]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h2 className="home-section-serif text-2xl font-medium tracking-[-0.015em] text-[var(--color-text-primary)] sm:text-[1.9rem]">
                        {section.heading}
                      </h2>
                    </div>

                    <div className="mt-5 space-y-5">
                      {section.paragraphs.map((paragraph, pIndex) => (
                        <p
                          key={pIndex}
                          className="text-pretty text-[16px] leading-[1.78] text-[var(--color-text-secondary)] sm:text-[17px]"
                        >
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>

            {/* Quiet left-ruled editorial note */}
            <aside className="mt-14 border-l-2 border-[var(--color-accent-brand)] pl-5 sm:mt-16">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
                Editorial Note
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                Maintained by{" "}
                <span className="font-semibold text-[var(--color-text-primary)]">
                  {post.author}
                </span>
                . Updated whenever browser APIs, workflows, or performance guidance change.
              </p>
            </aside>

            {/* Continue reading */}
            {otherPosts.length > 0 ? (
              <section className="mt-14 border-t border-[var(--color-border-primary)] pt-10 sm:mt-16 sm:pt-12">
                <div className="mb-6 flex items-baseline justify-between gap-4">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
                    Keep reading
                  </p>
                  <Link
                    to="/blog"
                    className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-accent-brand)]"
                  >
                    All notes →
                  </Link>
                </div>

                <div className="divide-y divide-[var(--color-border-primary)] border-y border-[var(--color-border-primary)]">
                  {otherPosts.map((item) => (
                    <Link
                      key={item.slug}
                      to={`/blog/${item.slug}`}
                      className="group flex items-baseline justify-between gap-6 py-4 transition-colors sm:py-5"
                    >
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-semibold tracking-[-0.01em] text-[var(--color-text-primary)] transition-colors group-hover:text-[var(--color-accent-brand)]">
                          {item.title}
                        </h3>
                        <p className="mt-1 font-mono text-[11px] text-[var(--color-text-muted)]">
                          {item.publishedAt} · {item.readingMinutes} min read
                        </p>
                      </div>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--color-text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--color-accent-brand)]" />
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}
          </div>
        </div>
      </article>
    </>
  );
}
