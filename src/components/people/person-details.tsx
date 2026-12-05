import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { cn } from "cn";
import { Suspense } from "react";
import { isNonNullish, isTruthy } from "remeda";

import { ExternalLinksSkeleton } from "@/components/shared/external-links";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { date } from "@/lib/date";
import { tmdbContent } from "@/lib/tmdb-content";
import { tmdbImageUrl } from "@/lib/tmdb-images";

import {
  MediaDetailViewBackdrop,
  MediaDetailViewContent,
  MediaDetailViewHero,
  MediaDetailViewPoster,
  MediaDetailViewRoot,
} from "../media/media-detail-view";
import { Prose } from "../shared/prose";
import { ShareButton } from "../shared/share-button";
import { PersonExternalLinks } from "./external-links";

interface PersonDetailsProps {
  person: {
    backdrop_path?: string;
    biography?: string;
    birthday?: string;
    id?: number;
    known_for_department?: string;
    name?: string;
    place_of_birth?: string;
    popularity?: number;
    profile_path?: string;
  };
}

export const PersonDetails = ({ person }: PersonDetailsProps) => {
  const tabValue = useRouterState({
    select: (s) => {
      if (person.id === undefined) {
        return null;
      }

      const pathname =
        s.location.pathname.replace(/\/$/u, "") || s.location.pathname;

      const base = `/people/${person.id}`;

      if (pathname === `${base}/credits`) {
        return "credits";
      }

      if (pathname === `${base}/images`) {
        return "images";
      }

      if (pathname === base) {
        return "known-for";
      }

      return null;
    },
  });

  const card = (
    <Card
      className={cn(
        "min-w-0 flex-1",
        !isTruthy(person.profile_path) && "md:col-span-2",
      )}
    >
      <CardHeader>
        <div className="flex flex-wrap gap-2 lg:flex-nowrap lg:justify-end">
          {isNonNullish(person.popularity) ? (
            <Badge variant="secondary">
              Popularity {person.popularity.toFixed(1)}
            </Badge>
          ) : null}
          <Badge variant="secondary">
            {person.known_for_department ?? "N/A"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <Prose size="lg">
          <h1>{person.name}</h1>
          {isTruthy(person.birthday) ? (
            <p>
              {isTruthy(person.place_of_birth)
                ? `${date(person.birthday)} - ${person.place_of_birth}`
                : date(person.birthday)}
            </p>
          ) : (
            <p>No birthday available.</p>
          )}
          {isTruthy(person.biography) ? (
            <div
              // oxlint-disable-next-line react/no-danger -- sanitized by tmdbContent (DOMPurify)
              dangerouslySetInnerHTML={{
                __html: tmdbContent(person.biography),
              }}
            />
          ) : (
            <p>No biography available.</p>
          )}
        </Prose>
      </CardContent>
      <CardFooter>
        <div className="flex w-full flex-wrap gap-2">
          {isTruthy(person.id) ? (
            <Suspense fallback={<ExternalLinksSkeleton />}>
              <PersonExternalLinks id={person.id} />
            </Suspense>
          ) : null}
          {isTruthy(person.name) && isTruthy(person.id) ? (
            <ShareButton title={person.name} url={`/people/${person.id}`} />
          ) : null}
        </div>
      </CardFooter>
    </Card>
  );

  return (
    <div className="flex min-h-screen flex-col gap-0">
      <MediaDetailViewBackdrop backdropPath={person.backdrop_path} />
      <MediaDetailViewRoot>
        <MediaDetailViewHero
          className={
            isTruthy(person.backdrop_path)
              ? "md:-mt-32 xl:-mt-40"
              : "md:mt-8 xl:mt-12"
          }
        >
          {isTruthy(person.profile_path) ? (
            <MediaDetailViewPoster overlap={Boolean(person.backdrop_path)}>
              <img
                alt={person.name ?? "Person image"}
                className="size-full rounded-none border object-cover shadow-2xl"
                src={tmdbImageUrl(person.profile_path, "w500")}
              />
            </MediaDetailViewPoster>
          ) : null}
          {card}
        </MediaDetailViewHero>
        <MediaDetailViewContent className="flex flex-col gap-8">
          {isTruthy(person.id) ? (
            <Tabs value={tabValue}>
              <TabsList className="w-full [scrollbar-width:none] justify-start overflow-x-auto overflow-y-hidden md:w-auto md:justify-center [&::-webkit-scrollbar]:hidden">
                <TabsTrigger
                  nativeButton={false}
                  render={
                    <Link
                      params={{ id: person.id }}
                      resetScroll={false}
                      to="/people/$id"
                    />
                  }
                  value="known-for"
                >
                  Known for
                </TabsTrigger>
                <TabsTrigger
                  nativeButton={false}
                  render={
                    <Link
                      params={{ id: person.id }}
                      resetScroll={false}
                      to="/people/$id/credits"
                    />
                  }
                  value="credits"
                >
                  Credits
                </TabsTrigger>
                <TabsTrigger
                  nativeButton={false}
                  render={
                    <Link
                      params={{ id: person.id }}
                      resetScroll={false}
                      to="/people/$id/images"
                    />
                  }
                  value="images"
                >
                  Images
                </TabsTrigger>
              </TabsList>
            </Tabs>
          ) : null}
          <Outlet />
        </MediaDetailViewContent>
      </MediaDetailViewRoot>
    </div>
  );
};
