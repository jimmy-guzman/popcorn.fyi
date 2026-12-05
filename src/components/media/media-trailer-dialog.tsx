import { isTruthy } from "remeda";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { youtubeVideoUrl } from "@/lib/tmdb-youtube";

interface MediaTrailerDialogProps {
  handleClose: () => void;
  trailer?: {
    key?: string;
    name?: string;
  };
}

const trailerHeading = (trailer: MediaTrailerDialogProps["trailer"]) => {
  if (!trailer) {
    return "N/A";
  }

  const name = trailer.name?.trim();

  if (!isTruthy(name)) {
    return "N/A";
  }

  return name;
};

export const MediaTrailerDialog = ({
  handleClose,
  trailer,
}: MediaTrailerDialogProps) => {
  const heading = trailerHeading(trailer);

  return (
    <Dialog
      defaultOpen
      onOpenChange={(open) => {
        if (!open) {
          handleClose();
        }
      }}
    >
      <DialogContent className="max-w-5xl sm:max-w-5xl" showCloseButton>
        <DialogHeader>
          <DialogTitle>{heading}</DialogTitle>
          <DialogDescription>
            Press ESC key or click outside to close.
          </DialogDescription>
        </DialogHeader>
        {isTruthy(trailer?.key) ? (
          <iframe
            allow="autoplay; encrypted-media"
            allowFullScreen
            className="aspect-square size-full rounded sm:aspect-video"
            // oxlint-disable-next-line react/iframe-missing-sandbox -- cross-origin YouTube embed needs scripts and same-origin to play; it cannot reach this document
            sandbox="allow-scripts allow-same-origin allow-presentation"
            src={youtubeVideoUrl(trailer.key, { autoplay: true })}
            title={heading}
          />
        ) : (
          <p>No trailer found.</p>
        )}
      </DialogContent>
    </Dialog>
  );
};
