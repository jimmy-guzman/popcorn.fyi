import { useNavigate, useSearch } from "@tanstack/react-router";
import { useMemo } from "react";
import { isTruthy } from "remeda";
import type * as v from "valibot";

import { DiscoverCompanyCombobox } from "@/components/shared/discover-company-combobox";
import { DiscoverDateField } from "@/components/shared/discover-date-field";
import { DiscoverFilterBar } from "@/components/shared/discover-filter-bar";
import { DiscoverFilterCombobox } from "@/components/shared/discover-filter-combobox";
import type { DiscoverSchema } from "@/data/movie/discover.list";

type MovieDiscoverPatch = Partial<v.InferInput<typeof DiscoverSchema>>;

type MovieSortBy = v.InferOutput<typeof DiscoverSchema>["sort_by"];

const sortOptions: { label: string; value: MovieSortBy }[] = [
  { label: "Original title (A-Z)", value: "original_title.asc" },
  { label: "Original title (Z-A)", value: "original_title.desc" },
  { label: "Popularity (low to high)", value: "popularity.asc" },
  { label: "Popularity (high to low)", value: "popularity.desc" },
  { label: "Revenue (low to high)", value: "revenue.asc" },
  { label: "Revenue (high to low)", value: "revenue.desc" },
  { label: "Release date (oldest first)", value: "primary_release_date.asc" },
  { label: "Release date (newest first)", value: "primary_release_date.desc" },
  { label: "Title (A-Z)", value: "title.asc" },
  { label: "Title (Z-A)", value: "title.desc" },
  { label: "Rating (low to high)", value: "vote_average.asc" },
  { label: "Rating (high to low)", value: "vote_average.desc" },
  { label: "Vote count (low to high)", value: "vote_count.asc" },
  { label: "Vote count (high to low)", value: "vote_count.desc" },
];

interface MovieDiscoverFiltersOptions {
  genres: {
    id: number;
    name?: string | undefined;
  }[];
  languages: {
    english_name?: string | undefined;
    iso_639_1?: string | undefined;
    name?: string | undefined;
  }[];
  providers: {
    display_priorities?: Record<string, number> | undefined;
    display_priority?: number;
    logo_path?: string | undefined;
    provider_id?: number;
    provider_name?: string | undefined;
  }[];
  regions: {
    english_name?: string | undefined;
    iso_3166_1?: string | undefined;
    native_name?: string | undefined;
  }[];
}

export const MovieDiscoverFilters = ({
  genres,
  languages,
  providers,
  regions,
}: MovieDiscoverFiltersOptions) => {
  const search = useSearch({ from: "/_layout/movies/discover/_layout" });
  const navigate = useNavigate();

  const setFilters = (patch: MovieDiscoverPatch) => {
    void navigate({
      search: (prev) => ({ ...prev, ...patch, page: undefined }),
      to: ".",
    });
  };

  const genreOptions = useMemo(
    () =>
      genres.map((genre) => ({
        label: genre.name ?? String(genre.id),
        value: String(genre.id),
      })),
    [genres],
  );

  const languageOptions = useMemo(
    () =>
      languages
        .filter((language) => isTruthy(language.iso_639_1))
        .map((language) => ({
          label: language.english_name ?? String(language.iso_639_1),
          value: String(language.iso_639_1),
        })),
    [languages],
  );

  const providerOptions = useMemo(
    () =>
      providers
        .filter((provider) => isTruthy(provider.provider_id))
        .map((provider) => ({
          label: provider.provider_name ?? String(provider.provider_id),
          value: String(provider.provider_id),
        })),
    [providers],
  );

  const regionOptions = useMemo(
    () =>
      regions
        .filter((region) => isTruthy(region.iso_3166_1))
        .map((region) => ({
          label: region.english_name ?? String(region.iso_3166_1),
          value: String(region.iso_3166_1),
        })),
    [regions],
  );

  const hasFilters = [
    search.with_genres,
    search.with_original_language,
    search.with_watch_providers,
    search.with_companies,
    search.primary_release_date_gte,
    search.primary_release_date_lte,
  ].some(isTruthy);

  const clearAll = () => {
    setFilters({
      primary_release_date_gte: undefined,
      primary_release_date_lte: undefined,
      with_companies: undefined,
      with_genres: undefined,
      with_original_language: undefined,
      with_watch_providers: undefined,
    });
  };

  return (
    <DiscoverFilterBar
      filters={(size) => [
        {
          control: (
            <DiscoverFilterCombobox
              label="Genre"
              onChange={(next) => {
                setFilters({ with_genres: next ?? undefined });
              }}
              options={genreOptions}
              size={size}
              value={search.with_genres ?? null}
            />
          ),
          isSet: isTruthy(search.with_genres),
          key: "genre",
        },
        {
          control: (
            <DiscoverFilterCombobox
              label="Service"
              onChange={(next) => {
                setFilters({ with_watch_providers: next ?? undefined });
              }}
              options={providerOptions}
              size={size}
              value={search.with_watch_providers ?? null}
            />
          ),
          isSet: isTruthy(search.with_watch_providers),
          key: "service",
        },
        {
          control: (
            <DiscoverFilterCombobox
              isRequired
              label="Region"
              onChange={(next) => {
                setFilters({ watch_region: next ?? undefined });
              }}
              options={regionOptions}
              size={size}
              value={search.watch_region}
            />
          ),
          // The region always has a value. It only narrows the list once a service is chosen.
          isSet: isTruthy(search.with_watch_providers),
          key: "region",
        },
        {
          control: (
            <DiscoverFilterCombobox
              label="Language"
              onChange={(next) => {
                setFilters({ with_original_language: next ?? undefined });
              }}
              options={languageOptions}
              size={size}
              value={search.with_original_language ?? null}
            />
          ),
          isSet: isTruthy(search.with_original_language),
          key: "language",
        },
        {
          control: (
            <DiscoverCompanyCombobox
              onChange={(next) => {
                setFilters({ with_companies: next ?? undefined });
              }}
              size={size}
              value={search.with_companies ?? null}
            />
          ),
          isSet: isTruthy(search.with_companies),
          key: "company",
        },
        {
          control: (
            <DiscoverDateField
              label="Released from"
              onChange={(next) => {
                setFilters({ primary_release_date_gte: next });
              }}
              size={size}
              value={search.primary_release_date_gte}
            />
          ),
          isSet: isTruthy(search.primary_release_date_gte),
          key: "from",
        },
        {
          control: (
            <DiscoverDateField
              label="Released until"
              onChange={(next) => {
                setFilters({ primary_release_date_lte: next });
              }}
              size={size}
              value={search.primary_release_date_lte}
            />
          ),
          isSet: isTruthy(search.primary_release_date_lte),
          key: "until",
        },
      ]}
      onClearAll={hasFilters ? clearAll : undefined}
      sort={
        <DiscoverFilterCombobox
          isRequired
          label="Sort"
          onChange={(next) => {
            setFilters({ sort_by: next ?? undefined });
          }}
          options={sortOptions}
          size="sm"
          value={search.sort_by}
        />
      }
    />
  );
};
