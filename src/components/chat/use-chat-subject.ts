import type { QueryClient } from "@tanstack/react-query";
import { skipToken, useQuery, useQueryClient } from "@tanstack/react-query";
import { isTruthy } from "remeda";

import { site } from "@/config/site";
import { collectionOptions } from "@/data/collection";
import { movieDetailsOptions } from "@/data/movie/details";
import { personDetailsOptions } from "@/data/people/details";
import { tvDetailsOptions } from "@/data/tv/details";
import { year } from "@/lib/date";
import type { ChatPage } from "@/schemas/chat";

/** Reads the page's name from the data its own route loads, so a page already on screen costs no request. Throws when TMDB has no name for it. */
const readSubject = async (queryClient: QueryClient, page: ChatPage) => {
  if (page.kind === "discover") {
    const { movies, tvShows } = site.pages.discover;

    // The page's own heading, which holds with no filter set.
    return {
      image: undefined,
      label: page.mediaType === "movie" ? movies.title : tvShows.title,
    };
  }

  const subjects = {
    collection: async () => {
      const collection = await queryClient.query({
        ...collectionOptions(page.id),
        staleTime: "static",
      });

      return {
        date: undefined,
        image: collection.poster_path,
        name: collection.name,
      };
    },
    movie: async () => {
      const movie = await queryClient.query({
        ...movieDetailsOptions(page.id),
        staleTime: "static",
      });

      return {
        date: movie.release_date,
        image: movie.poster_path,
        name: movie.title,
      };
    },
    person: async () => {
      const person = await queryClient.query({
        ...personDetailsOptions(page.id),
        staleTime: "static",
      });

      return { date: undefined, image: person.profile_path, name: person.name };
    },
    tv: async () => {
      const show = await queryClient.query({
        ...tvDetailsOptions(page.id),
        staleTime: "static",
      });

      return {
        date: show.first_air_date,
        image: show.poster_path,
        name: show.name,
      };
    },
  };

  const { date, image, name } = await subjects[page.kind]();

  if (!isTruthy(name)) {
    throw new Error(`TMDB returned no name for ${page.kind} ${page.id}`);
  }

  return {
    image: isTruthy(image) ? image : undefined,
    label: isTruthy(date) ? `${name} (${year(date)})` : name,
  };
};

/**
 * What to call the page a visitor asks from. Undefined on a page the assistant
 * is not told about, while the page's data loads, and when that data fails to
 * load.
 */
export const useChatSubject = (page: ChatPage | undefined) => {
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryFn: page
      ? async () => await readSubject(queryClient, page)
      : skipToken,
    queryKey: ["chat", "subject", page],
  });

  return data;
};
