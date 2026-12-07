import { ShareIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

interface ShareButtonProps {
  /** The title of the content being shared */
  title: string;
  /** The URL path of the content */
  url: string;
}

/**
 * A button component that enables users to share content via the Web Share API.
 * Falls back to copying the URL to the clipboard if the Web Share API is unavailable.
 *
 * @example
 * <ShareButton title="Inception" url="/movies/123" />
 */
export const ShareButton = ({ title, url }: ShareButtonProps) => {
  const handleShare = async () => {
    const data = { title, url };

    try {
      if (navigator.canShare?.(data)) {
        await navigator.share(data);
      } else {
        await navigator.clipboard.writeText(
          new URL(url, window.location.origin).href,
        );
        toast.add({ title: "Link copied", type: "success" });
      }
    } catch (error) {
      // Closing the share sheet rejects with AbortError; that is not a failure.
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }

      toast.add({
        description: "Copy the address from your browser instead.",
        title: "Couldn't share this page",
        type: "error",
      });
    }
  };

  return (
    <Button
      className="touch-target"
      onClick={() => {
        void handleShare();
      }}
      type="button"
      variant="outline"
    >
      Share <ShareIcon data-icon="inline-end" />
    </Button>
  );
};
