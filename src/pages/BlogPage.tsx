import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { SeoHead } from "@/components/seo/SeoHead";
import { publishedBlogPosts } from "@/data/blogPosts";
import { buildBlogIndexSeo } from "@/lib/seo";

export function BlogPage() {
  const seoMetadata = buildBlogIndexSeo(publishedBlogPosts.length);

  return (
    <>
      <SeoHead metadata={seoMetadata} />

      <div className="mx-auto max-w-6xl px-5 pb-16 pt-10 sm:px-8 sm:pb-24 sm:pt-14 lg:px-10">
        {/* Editorial Header */}
        <header className="max-w-3xl">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
            Field Notes · {publishedBlogPosts.length} Guide{publishedBlogPosts.length === 1 ? "" : "s"}
          </p>

          <h1 className="home-hero-serif mt-4 text-balance text-4xl font-medium leading-[1.04] tracking-[-0.025em] text-[var(--color-text-primary)] sm:text-5xl lg:text-6xl">
            Notes on{" "}
            <em className="italic text-[var(--color-accent-brand)]">private</em>{" "}
            utility software.
          </h1>

          <p className="mt-4 max-w-xl text-pretty text-[15px] leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
            Practical playbooks on browser-side performance, clean tool UX, search
            discoverability, and shipping software that respects user files.
          </p>
        </header>

        {/* Hairline Editorial Article Index */}
        <section className="mt-12 border-t border-[var(--color-border-primary)] sm:mt-16">
          {publishedBlogPosts.length === 0 ? (
            <div className="py-16 text-sm text-[var(--color-text-secondary)]">
              No notes published yet. Add entries to{" "}
              <span className="font-semibold text-[var(--color-text-primary)]">
                src/data/blogPosts.ts
              </span>{" "}
              to publish automatically.
            </div>
          ) : (
            <div className="divide-y divide-[var(--color-border-primary)] border-b border-[var(--color-border-primary)]">
              {publishedBlogPosts.map((post, index) => (
                <article key={post.slug}>
                  <Link
                    to={`/blog/${post.slug}`}
                    className="group grid grid-cols-1 gap-4 py-8 transition-colors sm:py-10 md:-mx-4 md:grid-cols-[9rem_minmax(0,1fr)_auto] md:items-start md:gap-8 md:rounded-xl md:px-4 md:hover:bg-[var(--color-bg-card)]/65"
                  >
                    {/* Date & index column */}
                    <div className="flex items-center gap-3 md:flex-col md:items-start md:gap-1.5">
                      <span className="font-mono text-xs text-[var(--color-accent-brand)]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="font-mono text-xs text-[var(--color-text-muted)]">
                        {post.publishedAt}
                      </span>
                      <span className="font-mono text-[11px] text-[var(--color-text-muted)] md:mt-0.5">
                        {post.readingMinutes} min read
                      </span>
                    </div>

                    {/* Title, excerpt, quiet tags */}
                    <div className="min-w-0">
                      <h2 className="home-section-serif text-2xl font-medium tracking-[-0.015em] text-[var(--color-text-primary)] transition-colors sm:text-[1.75rem] md:group-hover:text-[var(--color-accent-brand)]">
                        {post.title}
                      </h2>

                      <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-[15px]">
                        {post.description}
                      </p>

                      {post.tags.length > 0 ? (
                        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-[var(--color-text-muted)]">
                          {post.tags.map((tag) => (
                            <span key={tag}>#{tag}</span>
                          ))}
                        </div>
                      ) : null}
                    </div>

                    {/* Arrow */}
                    <div className="flex items-center gap-1 text-xs font-semibold text-[var(--color-text-secondary)] md:mt-1 md:group-hover:text-[var(--color-accent-brand)]">
                      <span className="md:hidden">Read note</span>
                      <ArrowUpRight className="h-4 w-4 transition-transform md:group-hover:translate-x-0.5 md:group-hover:-translate-y-0.5" />
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
