import { ListContentSkeleton } from "./list-content-skeleton";

/** A page of tiles under its title, like popular movies, while the page loads. */
export const ListPageSkeleton = ({ title }: { title: string }) => (
  <div className="flex flex-col gap-6">
    <h1 className="text-2xl font-semibold tracking-tight text-balance">
      {title}
    </h1>
    <ListContentSkeleton />
  </div>
);
