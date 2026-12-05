import { useId } from "react";
import { capitalize, isTruthy } from "remeda";

import { Item, ItemContent, ItemMedia, ItemTitle } from "@/components/ui/item";
import { hasKey } from "@/lib/predicates";
import { tmdbImageUrl } from "@/lib/tmdb-images";

import { Prose } from "../shared/prose";

interface MediaProvidersProps {
  providers: {
    logo_path?: string;
    provider_id?: number;
    provider_name?: string;
  }[];
  title: "ads" | "buy" | "rent" | "stream";
}

export const MediaProviders = ({ providers, title }: MediaProvidersProps) => {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="flex min-w-56 flex-col gap-2"
    >
      <Prose size="sm">
        <h3 id={headingId}>{capitalize(title)}</h3>
      </Prose>
      <ul aria-labelledby={headingId} className="flex flex-col gap-2">
        {providers.filter(hasKey("provider_id")).map((provider) => {
          const name = provider.provider_name?.trim();

          return isTruthy(provider.logo_path) ? (
            <Item
              key={provider.provider_id}
              render={<li />}
              size="sm"
              variant="outline"
            >
              <ItemMedia variant="image">
                <img
                  alt=""
                  decoding="async"
                  loading="lazy"
                  src={tmdbImageUrl(provider.logo_path, "w185")}
                />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>
                  {isTruthy(name) ? name : "Unknown provider"}
                </ItemTitle>
              </ItemContent>
            </Item>
          ) : null;
        })}
      </ul>
    </section>
  );
};
