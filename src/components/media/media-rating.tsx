import { isTruthy } from "remeda";

interface MediaRatingProps {
  average?: null | number;
  count?: null | number;
}

export const MediaRating = ({ average, count }: MediaRatingProps) => {
  if (!isTruthy(average) || count === 0) {
    return <span className="text-muted-foreground">No votes yet</span>;
  }

  return (
    <span className="whitespace-nowrap tabular-nums">
      <span className="sr-only">Rated </span>
      {average.toFixed(1)}
      <span className="text-muted-foreground">/10</span>
    </span>
  );
};
