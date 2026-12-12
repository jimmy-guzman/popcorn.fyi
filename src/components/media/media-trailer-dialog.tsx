import {
  hashKey,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { CatchBoundary } from "@tanstack/react-router";
import { CloudAlertIcon, VideoOffIcon } from "lucide-react";
import { Suspense, useRef } from "react";
import { isTruthy } from "remeda";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import type { movieVideosOptions } from "@/data/movie/details.videos";
import { selectYoutubeTrailer, youtubeVideoUrl } from "@/lib/tmdb-youtube";

interface TrailerProps {
  options: ReturnType<typeof movieVideosOptions>;
}

const TrailerHeader = ({ heading }: { heading: string }) => (
  <DialogHeader>
    <DialogTitle>{heading}</DialogTitle>
  </DialogHeader>
);

const Trailer = ({ options }: TrailerProps) => {
  const { data: trailer } = useSuspenseQuery({
    ...options,
    select: selectYoutubeTrailer,
  });

  const name = trailer?.name?.trim();
  const heading = isTruthy(name) ? name : "Trailer";

  return (
    <>
      <TrailerHeader heading={heading} />
      {isTruthy(trailer?.key) ? (
        <iframe
          allow="autoplay; encrypted-media"
          allowFullScreen
          className="aspect-video w-full"
          // oxlint-disable-next-line react/iframe-missing-sandbox -- cross-origin YouTube embed needs scripts and same-origin to play; it cannot reach this document
          sandbox="allow-scripts allow-same-origin allow-presentation"
          src={youtubeVideoUrl(trailer.key, { autoplay: true })}
          title={heading}
        />
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <VideoOffIcon />
            </EmptyMedia>
            <EmptyTitle>No trailer yet</EmptyTitle>
            <EmptyDescription>
              TMDB lists no YouTube trailer for this title.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </>
  );
};

const TrailerLoading = () => (
  <>
    <TrailerHeader heading="Trailer" />
    <Skeleton className="aspect-video w-full" />
  </>
);

const TrailerUnavailable = ({ reset }: ErrorComponentProps) => (
  <>
    <TrailerHeader heading="Trailer" />
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <CloudAlertIcon />
        </EmptyMedia>
        <EmptyTitle>The trailer didn&apos;t load</EmptyTitle>
        <EmptyDescription>
          The videos for this title didn&apos;t come through.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button onClick={reset} type="button">
          Try again
        </Button>
      </EmptyContent>
    </Empty>
  </>
);

interface MediaTrailerDialogProps extends TrailerProps {
  handleClose: () => void;
}

/** Opens at once and loads the trailer inside, so its loading and failure show where the person is looking. */
export const MediaTrailerDialog = ({
  handleClose,
  options,
}: MediaTrailerDialogProps) => {
  const client = useQueryClient();
  const popupRef = useRef<HTMLDivElement>(null);

  return (
    <Dialog
      defaultOpen
      onOpenChange={(open) => {
        if (!open) {
          handleClose();
        }
      }}
    >
      <DialogContent
        className="max-w-5xl sm:max-w-5xl"
        // By default focus moves to the first tabbable element, which is the YouTube iframe, and keys pressed inside a cross-origin frame never reach the dialog, so Escape would not close it.
        initialFocus={popupRef}
        ref={popupRef}
        showCloseButton
      >
        <CatchBoundary
          errorComponent={TrailerUnavailable}
          getResetKey={() => hashKey(options.queryKey)}
          onCatch={() => {
            client.removeQueries({ queryKey: options.queryKey, exact: true });
          }}
        >
          <Suspense fallback={<TrailerLoading />}>
            <Trailer options={options} />
          </Suspense>
        </CatchBoundary>
      </DialogContent>
    </Dialog>
  );
};
