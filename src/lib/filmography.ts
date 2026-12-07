import {
  countBy,
  firstBy,
  groupBy,
  identity,
  isTruthy,
  sortBy,
  unique,
} from "remeda";

import type { PersonCredits } from "@/data/people/details.credits";

import { orEmpty } from "./array";
import { hasId } from "./predicates";

const ACTING = "Acting";

// Sorts a title with no date after every dated one. Newest first then opens on it: an undated credit is usually unreleased work.
const UNDATED_SORT_KEY = "9999";

export const filmographySorts = ["newest", "oldest", "title"] as const;

export type FilmographySort = (typeof filmographySorts)[number];

interface Credit {
  department: string;
  episode_count?: number;
  first_air_date?: string;
  id: number;
  media_type?: string;
  name?: string;
  poster_path?: string;
  release_date?: string;
  role?: string;
  title?: string;
}

const mergeCredits = (sameTitle: [Credit, ...Credit[]]) => {
  const [credit] = sameTitle;

  return {
    date: [credit.release_date, credit.first_air_date].find(isTruthy),
    departments: unique(sameTitle.map((role) => role.department)),
    episodeCount: firstBy(sameTitle, [
      (role) => role.episode_count ?? 0,
      "desc",
    ]).episode_count,
    id: credit.id,
    mediaType: credit.media_type,
    posterPath: credit.poster_path,
    roles: unique(
      sameTitle.flatMap((role) => (isTruthy(role.role) ? [role.role] : [])),
    ),
    title: credit.title ?? credit.name,
  };
};

export type FilmographyTitle = ReturnType<typeof mergeCredits>;

/** A person's credits as one entry per title, carrying every role they had on it. */
export const listFilmography = ({ cast, crew }: PersonCredits) => {
  const credits = [
    ...orEmpty(cast).map((credit) => ({
      ...credit,
      department: ACTING,
      role: credit.character,
    })),
    ...orEmpty(crew).map((credit) => ({
      ...credit,
      department: credit.department ?? "Crew",
      role: credit.job,
    })),
  ].filter(hasId);

  return Object.values(
    groupBy(credits, (credit) => `${credit.media_type}-${credit.id}`),
  ).map(mergeCredits);
};

/** The departments a person worked in: the one they are known for first, then the largest. */
export const countDepartments = (
  titles: FilmographyTitle[],
  knownFor = ACTING,
) =>
  sortBy(
    Object.entries(
      countBy(
        titles.flatMap((title) => title.departments),
        identity(),
      ),
    ).map(([name, count]) => ({ count, name })),
    [(department) => department.name === knownFor, "desc"],
    [(department) => department.count, "desc"],
  );

export const sortFilmography = (
  titles: FilmographyTitle[],
  sort: FilmographySort,
) => {
  if (sort === "title") {
    return titles.toSorted((a, b) =>
      (a.title ?? "").localeCompare(b.title ?? ""),
    );
  }

  return sortBy(titles, [
    (title) => title.date ?? UNDATED_SORT_KEY,
    sort === "newest" ? "desc" : "asc",
  ]);
};
