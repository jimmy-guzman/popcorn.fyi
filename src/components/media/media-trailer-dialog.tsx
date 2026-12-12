import { VideoOffIcon } from "lucide-react";
import { useRef } from "react";
import { isTruthy } from "remeda";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { youtubeVideoUrl } from "@/lib/tmdb-youtube";

interface MediaTrailerDialogProps {
  handleClose: () => void;
  trailer?: {
    key?: string;
    name?: string;
  };
}

const trailerHeading = (trailer: MediaTrailerDialogProps["trailer"]) => {
  const name = trailer?.name?.trim();

  return isTruthy(name) ? name : "Trailer";
};

export const MediaTrailerDialog = ({
  handleClose,
  trailer,
}: MediaTrailerDialogProps) => {
  const heading = trailerHeading(trailer);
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
        <DialogHeader>
          <DialogTitle>{heading}</DialogTitle>
        </DialogHeader>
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
      </DialogContent>
    </Dialog>
  );
};
