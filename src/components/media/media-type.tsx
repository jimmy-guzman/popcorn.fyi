import { capitalize, isTruthy } from "remeda";

import { Badge } from "@/components/ui/badge";

export const MediaType = ({ mediaType }: { mediaType?: string }) =>
  isTruthy(mediaType) ? (
    <Badge variant="secondary">
      {mediaType === "tv" ? "TV show" : capitalize(mediaType)}
    </Badge>
  ) : null;
