"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { ChevronDownIcon, GitHubIcon, SearchIcon } from "@/components/icons";
import type { Messages } from "@/components/i18n";
import { format, type Locale } from "@/components/i18n-text";

const PAGE_SIZE = 6;

export type Contributor = {
  login: string;
  name?: string;
  avatar: string;
  url: string;
  commits: number;
};

export function ContributorDirectory({ contributors, locale, labels, newTab }: {
  contributors: Contributor[];
  locale: Locale;
  labels: Messages["home"]["contributors"];
  newTab: string;
}) {
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [showAvatars, setShowAvatars] = useState(false);
  const avatarGridId = useId();
  const term = query.trim().replace(/^@/, "").toLowerCase();
  const matching = contributors.filter(({ login, name }) =>
    login.toLowerCase().includes(term) || name?.toLowerCase().includes(term)
  );
  const visible = matching.slice(0, limit);
  const number = (n: number) => n.toLocaleString(locale);

  const updateQuery = (value: string) => {
    setQuery(value);
    setLimit(PAGE_SIZE);
  };

  return (
    <div className="mt-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex min-h-11 w-full max-w-md items-center gap-2.5 border border-line bg-surface px-3.5 focus-within:border-accent-ink">
          <SearchIcon className="size-4 shrink-0 text-accent-ink" aria-hidden />
          <span className="sr-only">{labels.search}</span>
          <input
            type="search"
            value={query}
            onChange={(event) => updateQuery(event.target.value)}
            placeholder={labels.search}
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent py-2.5 text-base text-foreground outline-none placeholder:text-muted"
          />
        </label>
        <p role="status" className="text-sm text-muted">
          {format(labels.results, { shown: number(visible.length), total: number(matching.length) })}
        </p>
      </div>

      {visible.length ? (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map(({ login, name, avatar, commits, url }) => (
            <li key={login} className="flex min-w-0 flex-col border border-line bg-surface p-4">
              <div className="flex min-w-0 items-center gap-3">
                <Image src={avatar} alt="" width={52} height={52} className="size-13 shrink-0 border border-line object-cover" />
                <div className="min-w-0">
                  <h3 className="truncate font-display text-base font-semibold text-foreground">{name ?? login}</h3>
                  <p className="truncate font-mono text-sm text-accent-ink">@{login}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-sm">
                <span className="text-muted tabular-nums">
                  {commits === 1 ? labels.oneCommit : format(labels.commits, { n: number(commits) })}
                </span>
                <a href={url} target="_blank" rel="noreferrer" className="sun-link inline-flex items-center gap-1.5 font-medium text-accent-ink">
                  <GitHubIcon className="size-4" aria-hidden />
                  {labels.profile}
                  <span className="sr-only"> · {login} {newTab}</span>
                </a>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 border border-line bg-surface p-4 text-muted">{labels.empty}</p>
      )}

      {limit < matching.length && (
        <button type="button" onClick={() => setLimit((count) => count + PAGE_SIZE)} className="sun-button-secondary mt-4 min-h-11 px-4 py-2 text-sm">
          {labels.more}
        </button>
      )}

      <button
        type="button"
        aria-expanded={showAvatars}
        aria-controls={avatarGridId}
        onClick={() => setShowAvatars((open) => !open)}
        className="sun-button-secondary mt-4 flex min-h-11 w-full items-center justify-between gap-3 px-4 py-2 text-left text-sm"
      >
        <span>{showAvatars ? labels.hideAvatars : format(labels.showAvatars, { n: number(contributors.length) })}</span>
        <ChevronDownIcon
          className={`size-4 shrink-0 motion-safe:transition-transform ${showAvatars ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      <div id={avatarGridId} hidden={!showAvatars}>
        {showAvatars && (
          <ul className="mt-3 flex flex-wrap gap-2 border border-line bg-surface p-4">
            {contributors.map(({ login, name, avatar, url }) => (
              <li key={login}>
                <a
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  title={name ? name + " (@" + login + ")" : "@" + login}
                  className="block rounded-full focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <Image src={avatar} alt="" width={36} height={36} loading="lazy" className="size-9 rounded-full border border-line object-cover hover:border-accent-ink" />
                  <span className="sr-only">@{login} {newTab}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
