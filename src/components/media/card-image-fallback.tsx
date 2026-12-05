import { cn } from "cn";
import { ImageOffIcon } from "lucide-react";

interface CardImageFallbackProps {
  className?: string;
}

export const CardImageFallback = ({ className }: CardImageFallbackProps) => (
  <div
    aria-label="Image unavailable"
    data-slot="card-image"
    className={cn(
      "flex aspect-2/3 w-full shrink-0 items-center justify-center bg-muted text-muted-foreground",
      className,
    )}
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- labeled icon box, there is no image to show
    role="img"
  >
    <ImageOffIcon aria-hidden className="size-10" />
  </div>
);
