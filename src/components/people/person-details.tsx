import { Outlet } from "@tanstack/react-router";
import { isNonNullish, isTruthy } from "remeda";

import { Badge } from "@/components/ui/badge";
import { personExternalOptions } from "@/data/people/details.external";
import { date } from "@/lib/date";

import { MediaDetailSummary } from "../media/media-detail-summary";
import { MediaDetailView } from "../media/media-detail-view";
import { ExternalLinks } from "../shared/external-links";
import { ShareButton } from "../shared/share-button";
import { PersonBiography } from "./person-biography";
import { usePersonTab } from "./person-details-pending";
import { PersonDetailsTabs } from "./person-details-tabs";

interface PersonDetailsProps {
  person: {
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
  const tabValue = usePersonTab();

  const poster = isTruthy(person.profile_path)
    ? { alt: person.name ?? "Person image", path: person.profile_path }
    : undefined;

  const tabs = isTruthy(person.id) ? (
    <PersonDetailsTabs id={person.id} value={tabValue} />
  ) : null;

  // The credits and the images lead with their own content, under one line that names the person.
  if (tabValue === "credits" || tabValue === "images") {
    return (
      <MediaDetailSummary
        facts={person.known_for_department}
        poster={poster}
        title={person.name}
      >
        {tabs}
        <Outlet />
      </MediaDetailSummary>
    );
  }

  return (
    <MediaDetailView
      body={
        <>
          {isTruthy(person.biography) ? (
            <PersonBiography biography={person.biography} key={person.id} />
          ) : (
            <p className="text-muted-foreground">No biography available.</p>
          )}
          <div className="flex flex-wrap gap-2">
            {isTruthy(person.name) && isTruthy(person.id) ? (
              <ShareButton title={person.name} url={`/people/${person.id}`} />
            ) : null}
            {isTruthy(person.id) ? (
              <ExternalLinks options={personExternalOptions(person.id)} />
            ) : null}
          </div>
        </>
      }
      heading={
        <>
          <h1 className="text-3xl font-semibold tracking-tight text-balance lg:text-4xl">
            {person.name}
          </h1>
          <p className="text-muted-foreground">
            {isTruthy(person.birthday)
              ? [date(person.birthday), person.place_of_birth]
                  .filter(isTruthy)
                  .join(" · ")
              : "No birthday available."}
          </p>
        </>
      }
      meta={
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">
            {person.known_for_department ?? "N/A"}
          </Badge>
          {isNonNullish(person.popularity) ? (
            <Badge variant="secondary">
              Popularity {person.popularity.toFixed(1)}
            </Badge>
          ) : null}
        </div>
      }
      poster={poster}
    >
      {tabs}
      <Outlet />
    </MediaDetailView>
  );
};
