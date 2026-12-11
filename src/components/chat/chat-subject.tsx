import { SlidersHorizontalIcon } from "lucide-react";

import {
  Attachment,
  AttachmentContent,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment";
import { tmdbImageUrl } from "@/lib/tmdb-images";

interface ChatSubjectProps {
  /** A TMDB image path for the page's poster or portrait. A page without one shows an icon. */
  image: string | undefined;
  label: string;
}

/** Shows which page the assistant has been told the visitor is on. */
export const ChatSubject = ({ image, label }: ChatSubjectProps) => (
  <Attachment size="xs">
    {image === undefined ? (
      <AttachmentMedia>
        <SlidersHorizontalIcon aria-hidden />
      </AttachmentMedia>
    ) : (
      <AttachmentMedia variant="image">
        <img alt="" src={tmdbImageUrl(image, "w185")} />
      </AttachmentMedia>
    )}
    <AttachmentContent>
      <AttachmentTitle>
        <span className="sr-only">Asking about </span>
        {label}
      </AttachmentTitle>
    </AttachmentContent>
  </Attachment>
);
