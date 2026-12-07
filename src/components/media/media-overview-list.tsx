interface MediaOverviewListProps {
  items: {
    title: string;
    value?: number | React.ReactNode | string;
  }[];
}

export const MediaOverviewList = ({ items }: MediaOverviewListProps) => (
  <dl className="grid grid-cols-2 gap-x-8 gap-y-6 border-t pt-6 text-sm sm:grid-cols-3 lg:grid-cols-4">
    {items.map(({ title, value }) => (
      <div className="flex min-w-0 flex-col gap-1" key={title}>
        <dt className="text-muted-foreground">{title}</dt>
        <dd className="font-medium text-pretty wrap-break-word tabular-nums">
          {value ?? "—"}
        </dd>
      </div>
    ))}
  </dl>
);
