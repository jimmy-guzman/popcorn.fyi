import { cn } from "cn";
import { ArrowUpRightIcon } from "lucide-react";
import { isTruthy } from "remeda";

import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { region } from "@/config/region";
import { urls } from "@/config/urls";
import { orEmpty } from "@/lib/array";
import { hasKey } from "@/lib/predicates";
import { tmdbImageUrl } from "@/lib/tmdb-images";

interface Provider {
  logo_path?: string;
  provider_id?: number;
  provider_name?: string;
}

interface MediaWhereToWatchProps {
  /** The offers in the site's region. Absent when the title has none there. */
  offers?: {
    ads?: Provider[];
    buy?: Provider[];
    flatrate?: Provider[];
    free?: Provider[];
    /** The page that lists every offer with a link to its provider. */
    link?: string;
    rent?: Provider[];
  };
}

const hasProviderId = hasKey("provider_id");

/**
 * Most stores both rent and sell a title. Listing them once keeps the two
 * rows from repeating the same logos.
 */
const groupOffers = ({
  ads,
  buy,
  flatrate,
  free,
  rent,
}: NonNullable<MediaWhereToWatchProps["offers"]>) => {
  const toRent = orEmpty(rent).filter(hasProviderId);
  const toBuy = orEmpty(buy).filter(hasProviderId);
  const rentIds = new Set(toRent.map((provider) => provider.provider_id));
  const buyIds = new Set(toBuy.map((provider) => provider.provider_id));

  return [
    { label: "Stream", providers: orEmpty(flatrate).filter(hasProviderId) },
    { label: "Free", providers: orEmpty(free).filter(hasProviderId) },
    { label: "Free with ads", providers: orEmpty(ads).filter(hasProviderId) },
    {
      label: "Rent or buy",
      providers: toRent.filter((provider) => buyIds.has(provider.provider_id)),
    },
    {
      label: "Rent",
      providers: toRent.filter((provider) => !buyIds.has(provider.provider_id)),
    },
    {
      label: "Buy",
      providers: toBuy.filter((provider) => !rentIds.has(provider.provider_id)),
    },
  ].filter((group) => group.providers.length > 0);
};

export const MediaWhereToWatch = ({ offers }: MediaWhereToWatchProps) => {
  const groups = offers ? groupOffers(offers) : [];

  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>
          <h2>Where to watch</h2>
        </CardTitle>
        <CardDescription>In {region.name}</CardDescription>
      </CardHeader>
      <CardContent>
        {groups.length > 0 ? (
          <dl className="flex flex-col gap-4">
            {groups.map((group) => (
              <div className="flex flex-col gap-2" key={group.label}>
                <dt className="text-xs font-medium text-muted-foreground">
                  {group.label}
                </dt>
                <dd>
                  <ul className="flex flex-wrap gap-2">
                    {group.providers.map((provider) => {
                      const trimmed = provider.provider_name?.trim();

                      const name = isTruthy(trimmed)
                        ? trimmed
                        : "Unknown provider";

                      return (
                        <li key={provider.provider_id}>
                          {isTruthy(provider.logo_path) ? (
                            <img
                              alt={name}
                              className="size-9 rounded-md"
                              decoding="async"
                              loading="lazy"
                              src={tmdbImageUrl(provider.logo_path, "w185")}
                              title={name}
                            />
                          ) : (
                            <span className="flex h-9 items-center rounded-md bg-muted px-2 text-xs">
                              {name}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-sm text-muted-foreground">
            No service in {region.name} streams, rents, or sells this title
            right now.
          </p>
        )}
      </CardContent>
      <CardFooter>
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          {isTruthy(offers?.link) && groups.length > 0 ? (
            <a
              className={cn(
                buttonVariants({ size: "sm", variant: "outline" }),
                "touch-target",
              )}
              href={offers.link}
              rel="noreferrer"
              target="_blank"
            >
              See all offers <ArrowUpRightIcon data-icon="inline-end" />
            </a>
          ) : null}
          <a
            className="touch-target flex shrink-0 items-center gap-1.5 text-xs whitespace-nowrap text-muted-foreground"
            href={urls.JustWatch}
            rel="noreferrer"
            target="_blank"
          >
            Data from
            <span className="sr-only">JustWatch</span>
            {/* The yellow logo is unreadable on a light card, so light mode shows the black one. Both files size themselves 300px wide, so the width is set here. */}
            <img
              alt=""
              className="h-2.5 w-16.5 dark:hidden"
              src={urls.JustWatchLogoBlack}
            />
            <img
              alt=""
              className="hidden h-2.5 w-16.5 dark:block"
              src={urls.JustWatchLogo}
            />
          </a>
        </div>
      </CardFooter>
    </Card>
  );
};
