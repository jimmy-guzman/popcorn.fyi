import { Badge } from "@/components/ui/badge";

interface MediaRatingProps {
  average?: number;
}

export const MediaRating = ({ average }: MediaRatingProps) => (
  <Badge variant="default">
    {average === undefined ? "N/A" : average.toFixed(1)}
  </Badge>
);
