import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { TrendingUpIcon } from "lucide-react";
import { isTruthy, take } from "remeda";

import { MediaListItem } from "@/components/media/media-list-item";
import { MovieHero } from "@/components/movie/movie-hero";
import { PersonHero } from "@/components/people/person-hero";
import { ListContent } from "@/components/shared/list-content";
import { Prose } from "@/components/shared/prose";
import { TvShowHero } from "@/components/tv/tv-show-hero";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { movieLogoOptions } from "@/data/movie/details.logo";
import { movieGenresOptions } from "@/data/movie/genres.list";
import { trendingAllOptions } from "@/data/trending.list";
import { tvLogoOptions } from "@/data/tv/details.logo";
import { tvGenresOptions } from "@/data/tv/genres.list";
import { orEmpty } from "@/lib/array";
import { hasId } from "@/lib/predicates";

const HERO_GENRE_LIMIT = 3;

interface Hero {
  backdrop_path?: string;
  genre_ids?: number[];
  id: number;
  media_type?: string;
  name?: string;
  overview?: string;
  title?: string;
}

const namedGenres = (
  genreIds: number[] | undefined,
  genres: { id?: number; name?: string }[],
) =>
  take(
    orEmpty(genreIds).flatMap((genreId) => {
      const genre = genres.find((candidate) => candidate.id === genreId);

      return isTruthy(genre?.id) ? [{ id: genre.id, name: genre.name }] : [];
    }),
    HERO_GENRE_LIMIT,
  );

const TrendingMovieHero = ({ movie }: { movie: Hero }) => {
  const { data: images } = useSuspenseQuery(movieLogoOptions(movie.id));
  const { data: genres } = useSuspenseQuery(movieGenresOptions());

  return (
    <MovieHero
      genres={namedGenres(movie.genre_ids, genres)}
      isTrending
      logo={images.logo}
      movie={movie}
    />
  );
};

const TrendingTvShowHero = ({ tvShow }: { tvShow: Hero }) => {
  const { data: images } = useSuspenseQuery(tvLogoOptions(tvShow.id));
  const { data: genres } = useSuspenseQuery(tvGenresOptions());

  return (
    <TvShowHero
      genres={namedGenres(tvShow.genre_ids, genres)}
      isTrending
      logo={images.logo}
      tvShow={tvShow}
    />
  );
};

const TrendingHero = ({ hero }: { hero: Hero }) => {
  if (hero.media_type === "tv") {
    return <TrendingTvShowHero tvShow={hero} />;
  }

  if (hero.media_type === "movie") {
    return <TrendingMovieHero movie={hero} />;
  }

  return <PersonHero person={hero} />;
};

const Home = () => {
  const { data: trending } = useSuspenseQuery(trendingAllOptions());
  const [hero, ...alsoTrending] = trending.filter(hasId);

  if (!hero) {
    return (
      <section className="flex min-h-[calc(100dvh-5rem)]">
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <TrendingUpIcon />
            </EmptyMedia>
            <EmptyTitle>Nothing trending right now</EmptyTitle>
            <EmptyDescription>
              TMDB has no trending titles today. Check back later.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <section className="-mx-4 w-[calc(100%+2rem)] max-w-none">
        <TrendingHero hero={hero} />
      </section>
      {alsoTrending.length > 0 ? (
        <section
          aria-labelledby="also-trending"
          className="flex flex-col gap-8"
        >
          <Prose>
            <h2 id="also-trending">Also trending today</h2>
          </Prose>
          <ListContent>
            {alsoTrending.map((item) => (
              <MediaListItem
                item={item}
                key={`${item.media_type}-${item.id}`}
              />
            ))}
          </ListContent>
        </section>
      ) : null}
    </div>
  );
};

export const Route = createFileRoute("/_layout/")({
  component: Home,
  loader: async ({ context }) => {
    const trending = await context.queryClient.query({
      ...trendingAllOptions(),
      staleTime: "static",
    });

    const hero = trending.find(hasId);

    if (hero?.media_type === "movie") {
      await Promise.all([
        context.queryClient.query({
          ...movieLogoOptions(hero.id),
          staleTime: "static",
        }),
        context.queryClient.query({
          ...movieGenresOptions(),
          staleTime: "static",
        }),
      ]);
    }

    if (hero?.media_type === "tv") {
      await Promise.all([
        context.queryClient.query({
          ...tvLogoOptions(hero.id),
          staleTime: "static",
        }),
        context.queryClient.query({
          ...tvGenresOptions(),
          staleTime: "static",
        }),
      ]);
    }
  },
});
