import { firstBy } from "remeda";

export const selectYoutubeTrailer = ({
  results,
}: {
  results?: {
    name?: string;
    official?: boolean;
    site?: string;
    type?: string;
  }[];
}) =>
  firstBy(
    (results ?? []).filter(
      (result) => result.type === "Trailer" && result.site === "YouTube",
    ),
    [(result) => result.official === true, "desc"],
  );

export const youtubeVideoUrl = (
  key: string,
  { autoplay = false }: { autoplay?: boolean } = {},
) =>
  `https://www.youtube.com/embed/${key}?rel=0&showinfo=0${
    autoplay ? "&autoplay=1&mute=1" : "&autoplay=0"
  }`;

export const youtubeWatchUrl = (key: string) =>
  `https://www.youtube.com/watch?v=${key}`;

export const youtubeThumbnailUrl = (key: string) =>
  `https://i.ytimg.com/vi/${key}/hqdefault.jpg`;
