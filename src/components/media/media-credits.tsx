import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader } from "@/components/ui/empty";
import { Separator } from "@/components/ui/separator";
import { site } from "@/config/site";
import { orEmpty } from "@/lib/array";
import { hasId } from "@/lib/predicates";

import { Prose } from "../shared/prose";
import { CastList } from "./cast-list";
import { CrewList } from "./crew-list";

interface MediaCreditsProps {
  credits: {
    cast?: {
      character?: string;
      id?: number;
      name?: string;
      profile_path?: string;
    }[];
    crew?: {
      id?: number;
      job?: string;
      name?: string;
      profile_path?: string;
    }[];
  };
}

/** Blockbusters list 100+ cast and 500+ crew; render a screenful until asked. */
const CREDITS_PREVIEW_LIMIT = 20;

export const MediaCredits = ({ credits }: MediaCreditsProps) => {
  const [showAllCast, setShowAllCast] = useState(false);
  const [showAllCrew, setShowAllCrew] = useState(false);
  const cast = orEmpty(credits.cast).filter(hasId);
  const crew = orEmpty(credits.crew).filter(hasId);

  return (
    <div className="flex w-full flex-col gap-4">
      <Prose>
        <h2 id="cast">{site.pages.media.credits.cast.title}</h2>
      </Prose>
      {cast.length > 0 ? (
        <>
          <CastList
            cast={showAllCast ? cast : cast.slice(0, CREDITS_PREVIEW_LIMIT)}
          />
          {cast.length > CREDITS_PREVIEW_LIMIT ? (
            <div>
              <Button
                aria-controls="cast-list"
                aria-expanded={showAllCast}
                onClick={() => {
                  setShowAllCast(!showAllCast);
                }}
                type="button"
                variant="outline"
              >
                {showAllCast
                  ? "Show fewer cast"
                  : `Show all ${cast.length} cast`}
              </Button>
            </div>
          ) : null}
        </>
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyDescription>
              {site.pages.media.credits.cast.unavailable}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
      <Separator className="my-2" />
      <Prose>
        <h2 id="crew">{site.pages.media.credits.crew.title}</h2>
      </Prose>
      {crew.length > 0 ? (
        <>
          <CrewList
            crew={showAllCrew ? crew : crew.slice(0, CREDITS_PREVIEW_LIMIT)}
          />
          {crew.length > CREDITS_PREVIEW_LIMIT ? (
            <div>
              <Button
                aria-controls="crew-list"
                aria-expanded={showAllCrew}
                onClick={() => {
                  setShowAllCrew(!showAllCrew);
                }}
                type="button"
                variant="outline"
              >
                {showAllCrew
                  ? "Show fewer crew"
                  : `Show all ${crew.length} crew`}
              </Button>
            </div>
          ) : null}
        </>
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyDescription>
              {site.pages.media.credits.crew.unavailable}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </div>
  );
};
