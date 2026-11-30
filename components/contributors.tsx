import { cacheLife, cacheTag } from "next/cache";
import Image from "next/image";
import { TAGS } from "@/components/github-fresh";
import { githubFetch } from "@/components/github-api";
import { format, getMessages, NUMBER_LOCALE, type Locale } from "@/components/i18n";
import { ChevronDownIcon, ExternalLinkIcon, GitHubIcon } from "@/components/icons";
import { MOD_API_REPO, MOD_API_REPO_URL } from "@/components/links";

// Include Horizon's inherited history alongside new contributions to Ari's fork.
const REPO = MOD_API_REPO;

const NOT_PEOPLE = new Set(["claude", "cursoragent", "noreply"]);

const FEATURED = 6;

type GitHubContributor = { login: string; avatar_url: string; html_url: string; contributions: number; type: string };
type Contributor = { login: string; avatar: string; url: string; commits: number };

export async function getContributors(): Promise<Contributor[] | null> {
  "use cache";
  cacheTag(TAGS.apiGaps);
  const all: GitHubContributor[] = [];
  try {
    for (let page = 1; page <= 5; page++) {
      const res = await githubFetch(`/repos/${REPO}/contributors?per_page=100&page=${page}`);
      if (!res.ok) throw new Error(`GitHub responded ${res.status} ${res.statusText}`);
      const batch: GitHubContributor[] = await res.json();
      all.push(...batch);
      if (batch.length < 100) break;
    }
  } catch (error) {
    console.error(`Couldn't load contributors for ${REPO}:`, error);
    cacheLife("minutes");
    return null;
  }

  cacheLife("hours");
  return all
    .filter((c) => c.type === "User" && !NOT_PEOPLE.has(c.login))
    .map((c) => ({ login: c.login, avatar: c.avatar_url, url: c.html_url, commits: c.contributions }));
}

export async function Contributors({ locale }: { locale: Locale }) {
  const { common, home: { contributors: t } } = getMessages(locale);
  const contributors = await getContributors();
  const featured = contributors?.slice(0, FEATURED) ?? [];
  const rest = contributors?.slice(FEATURED) ?? [];
  const count = contributors?.length ?? 0;
  const number = (n: number) => n.toLocaleString(NUMBER_LOCALE[locale]);
  const commitCount = (n: number) => n === 1 ? t.oneCommit : format(t.commits, { n: number(n) });

  return (
    <section id="contributors" aria-labelledby="contributors-title" className="scroll-mt-24 pb-8">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-5 border-b border-line pb-6">
          <div>
            <p className="text-sm font-medium text-accent-ink">{t.eyebrow}</p>
            <h2 id="contributors-title" className="mt-3 font-display text-[clamp(2rem,3.6vw,3rem)] leading-tight font-semibold tracking-tight text-balance">
              {count ? format(t.title, { n: number(count) }) : t.titleFallback}
            </h2>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-muted">{format(t.lead, { repo: REPO })}</p>
          </div>
          <a
            href={MOD_API_REPO_URL + "/graphs/contributors"}
            target="_blank"
            rel="noreferrer"
            className="sun-button-secondary inline-flex min-h-11 items-center gap-2 px-4 py-2 text-sm"
          >
            <GitHubIcon className="size-4" aria-hidden />
            {t.all}
            <span className="sr-only"> {common.newTab}</span>
          </a>
        </div>

        {featured.length > 0 && (
          <ul className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map(({ login, avatar, commits, url }) => (
              <li key={login} className="min-w-0">
                <a
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-full min-w-0 items-center gap-3 border border-line bg-surface p-4 transition-colors hover:border-accent/60 hover:bg-sky-surface focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <Image src={avatar} alt="" width={44} height={44} className="size-11 shrink-0 object-cover" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-foreground">{login}</span>
                    <span className="block text-sm text-muted tabular-nums">{commitCount(commits)}</span>
                  </span>
                  <ExternalLinkIcon className="size-4 shrink-0 text-muted" aria-hidden />
                  <span className="sr-only"> {common.newTab}</span>
                </a>
              </li>
            ))}
          </ul>
        )}

        {rest.length > 0 && (
          <details className="group mt-4 border border-line bg-surface">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-medium hover:bg-sky-surface [&::-webkit-details-marker]:hidden">
              <span className="group-open:hidden">{format(t.more, { n: number(rest.length) })}</span>
              <span className="hidden group-open:inline">{t.less}</span>
              <ChevronDownIcon className="size-4 shrink-0 text-muted motion-safe:transition-transform group-open:rotate-180" aria-hidden />
            </summary>
            <ul className="grid max-h-96 gap-x-4 overflow-y-auto border-t border-line px-4 py-2 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map(({ login, commits, url }) => (
                <li key={login} className="min-w-0">
                  <a href={url} target="_blank" rel="noreferrer" className="flex min-h-10 flex-wrap items-baseline justify-between gap-x-2 border-b border-line/60 px-1 py-2 text-sm hover:text-accent-ink focus-visible:outline-2">
                    <span className="min-w-0 [overflow-wrap:anywhere]">{login}</span>
                    <span className="text-xs text-muted tabular-nums">{commitCount(commits)}</span>
                    <span className="sr-only"> {common.newTab}</span>
                  </a>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </section>
  );
}
