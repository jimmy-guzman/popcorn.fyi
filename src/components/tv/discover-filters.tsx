import { useNavigate, useSearch } from "@tanstack/react-router";
import { useMemo } from "react";
import { isTruthy } from "remeda";
import type * as v from "valibot";

import type { ActiveFilter } from "@/components/shared/discover-active-filters";
import { DiscoverActiveFilters } from "@/components/shared/discover-active-filters";
import { DiscoverCompanyCombobox } from "@/components/shared/discover-company-combobox";
import { DiscoverCompanyLabel } from "@/components/shared/discover-company-label";
import { DiscoverDateField } from "@/components/shared/discover-date-field";
import { DiscoverFilterCombobox } from "@/components/shared/discover-filter-combobox";
import { DiscoverFiltersPanel } from "@/components/shared/discover-filters-panel";
import { Field, FieldLabel } from "@/components/ui/field";
import type { DiscoverSchema } from "@/data/tv/discover.list";

type TvDiscoverPatch = Partial<v.InferInput<typeof DiscoverSchema>>;

type TvSortBy = v.InferOutput<typeof DiscoverSchema>["sort_by"];

const sortOptions: { label: string; value: TvSortBy }[] = [
  { label: "Original name (A-Z)", value: "original_name.asc" },
  { label: "Original name (Z-A)", value: "original_name.desc" },
  { label: "Popularity (low to high)", value: "popularity.asc" },
  { label: "Popularity (high to low)", value: "popularity.desc" },
  { label: "First air date (oldest first)", value: "first_air_date.asc" },
  { label: "First air date (newest first)", value: "first_air_date.desc" },
  { label: "Name (A-Z)", value: "name.asc" },
  { label: "Name (Z-A)", value: "name.desc" },
  { label: "Rating (low to high)", value: "vote_average.asc" },
  { label: "Rating (high to low)", value: "vote_average.desc" },
  { label: "Vote count (low to high)", value: "vote_count.asc" },
  { label: "Vote count (high to low)", value: "vote_count.desc" },
];

const labelFor = (
  options: { label: string; value: string }[],
  value: string | undefined,
) => options.find((option) => option.value === value)?.label ?? value;

interface TvDiscoverFiltersOptions {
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

export const TvDiscoverFilters = ({
  genres,
  languages,
  providers,
  regions,
}: TvDiscoverFiltersOptions) => {
  const search = useSearch({ from: "/_layout/tv-shows/discover/_layout" });
  const navigate = useNavigate();

  const setFilters = (patch: TvDiscoverPatch) => {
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
        .filter((language) => language.iso_639_1 !== undefined)
        .map((language) => ({
          label: language.english_name ?? String(language.iso_639_1),
          value: String(language.iso_639_1),
        })),
    [languages],
  );

  const providerOptions = useMemo(
    () =>
      providers
        .filter((provider) => provider.provider_id !== undefined)
        .map((provider) => ({
          label: provider.provider_name ?? String(provider.provider_id),
          value: String(provider.provider_id),
        })),
    [providers],
  );

  const regionOptions = useMemo(
    () =>
      regions
        .filter((region) => region.iso_3166_1 !== undefined)
        .map((region) => ({
          label: region.english_name ?? String(region.iso_3166_1),
          value: String(region.iso_3166_1),
        })),
    [regions],
  );

  const activeFilters: ActiveFilter[] = [];

  if (isTruthy(search.with_genres)) {
    activeFilters.push({
      key: "with_genres",
      label: "Genre",
      handleClear: () => {
        setFilters({ with_genres: undefined });
      },
      value: labelFor(genreOptions, search.with_genres) ?? "",
    });
  }

  if (isTruthy(search.with_original_language)) {
    activeFilters.push({
      key: "with_original_language",
      label: "Language",
      handleClear: () => {
        setFilters({ with_original_language: undefined });
      },
      value: labelFor(languageOptions, search.with_original_language) ?? "",
    });
  }

  if (isTruthy(search.with_watch_providers)) {
    activeFilters.push({
      key: "with_watch_providers",
      label: "Provider",
      handleClear: () => {
        setFilters({ with_watch_providers: undefined });
      },
      value: labelFor(providerOptions, search.with_watch_providers) ?? "",
    });
  }

  if (isTruthy(search.with_companies)) {
    const withCompanies = search.with_companies;

    activeFilters.push({
      key: "with_companies",
      label: "Company",
      handleClear: () => {
        setFilters({ with_companies: undefined });
      },
      value: <DiscoverCompanyLabel id={withCompanies} />,
    });
  }

  if (isTruthy(search.first_air_date_gte)) {
    activeFilters.push({
      key: "first_air_date_gte",
      label: "From",
      handleClear: () => {
        setFilters({ first_air_date_gte: undefined });
      },
      value: search.first_air_date_gte,
    });
  }

  if (isTruthy(search.first_air_date_lte)) {
    activeFilters.push({
      key: "first_air_date_lte",
      label: "To",
      handleClear: () => {
        setFilters({ first_air_date_lte: undefined });
      },
      value: search.first_air_date_lte,
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <DiscoverFiltersPanel activeCount={activeFilters.length}>
        <Field>
          <FieldLabel htmlFor="discover-genre">Genre</FieldLabel>
          <DiscoverFilterCombobox
            id="discover-genre"
            onChange={(next) => {
              setFilters({ with_genres: next ?? undefined });
            }}
            options={genreOptions}
            placeholder="Pick a genre"
            value={search.with_genres ?? null}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="discover-language">Language</FieldLabel>
          <DiscoverFilterCombobox
            id="discover-language"
            onChange={(next) => {
              setFilters({ with_original_language: next ?? undefined });
            }}
            options={languageOptions}
            placeholder="Pick a language"
            value={search.with_original_language ?? null}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="discover-provider">Provider</FieldLabel>
          <DiscoverFilterCombobox
            id="discover-provider"
            onChange={(next) => {
              setFilters({ with_watch_providers: next ?? undefined });
            }}
            options={providerOptions}
            placeholder="Pick a provider"
            value={search.with_watch_providers ?? null}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="discover-company">Company</FieldLabel>
          <DiscoverCompanyCombobox
            id="discover-company"
            onChange={(next) => {
              setFilters({ with_companies: next ?? undefined });
            }}
            value={search.with_companies ?? null}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="discover-region">Region</FieldLabel>
          <DiscoverFilterCombobox
            id="discover-region"
            onChange={(next) => {
              setFilters({ watch_region: next ?? undefined });
            }}
            options={regionOptions}
            placeholder="Region"
            value={search.watch_region}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="discover-from">From</FieldLabel>
          <DiscoverDateField
            id="discover-from"
            onChange={(next) => {
              setFilters({ first_air_date_gte: next });
            }}
            placeholder="Pick a start date"
            value={search.first_air_date_gte}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="discover-to">To</FieldLabel>
          <DiscoverDateField
            id="discover-to"
            onChange={(next) => {
              setFilters({ first_air_date_lte: next });
            }}
            placeholder="Pick an end date"
            value={search.first_air_date_lte}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="discover-sort">Sort by</FieldLabel>
          <DiscoverFilterCombobox
            id="discover-sort"
            onChange={(next) => {
              setFilters({ sort_by: next ?? undefined });
            }}
            options={sortOptions}
            placeholder="Sort by"
            value={search.sort_by}
          />
        </Field>
      </DiscoverFiltersPanel>
      <DiscoverActiveFilters
        filters={activeFilters}
        onClearAll={() => {
          setFilters({
            first_air_date_gte: undefined,
            first_air_date_lte: undefined,
            with_companies: undefined,
            with_genres: undefined,
            with_original_language: undefined,
            with_watch_providers: undefined,
          });
        }}
      />
    </div>
  );
};
