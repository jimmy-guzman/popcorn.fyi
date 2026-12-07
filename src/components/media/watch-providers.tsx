import {
  hashKey,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { CatchBoundary } from "@tanstack/react-router";
import { Suspense } from "react";

import { region } from "@/config/region";
import type { movieProvidersOptions } from "@/data/movie/details.providers";

import { MediaWhereToWatch } from "./media-where-to-watch";

interface WatchProvidersProps {
  options: ReturnType<typeof movieProvidersOptions>;
}

const ProviderOffers = ({ options }: WatchProvidersProps) => {
  const { data } = useSuspenseQuery(options);

  return <MediaWhereToWatch offers={data.results?.[region.code]} />;
};

const unavailable = () => <p>Watch providers are temporarily unavailable.</p>;

export const WatchProviders = ({ options }: WatchProvidersProps) => {
  const client = useQueryClient();

  return (
    <CatchBoundary
      errorComponent={unavailable}
      onCatch={() => {
        client.removeQueries({ queryKey: options.queryKey, exact: true });
      }}
      getResetKey={() => hashKey(options.queryKey)}
    >
      <Suspense fallback={null}>
        <ProviderOffers options={options} />
      </Suspense>
    </CatchBoundary>
  );
};
