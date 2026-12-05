import { isTruthy } from "remeda";

import { Badge } from "@/components/ui/badge";

interface MediaStatusProps {
  status?: string;
}

export const MediaStatus = ({ status }: MediaStatusProps) =>
  isTruthy(status) ? <Badge variant="secondary">{status}</Badge> : null;
