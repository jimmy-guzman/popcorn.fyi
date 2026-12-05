import { Empty, EmptyDescription, EmptyHeader } from "@/components/ui/empty";
import { urls } from "@/config/urls";

import { Prose } from "../shared/prose";
import { MediaProviders } from "./media-providers";

interface Provider {
  logo_path?: string;
  provider_id?: number;
  provider_name?: string;
}

interface MediaWatchProps {
  watchProviders?: {
    US?: {
      ads?: Provider[];
      buy?: Provider[];
      flatrate?: Provider[];
      link?: string;
      rent?: Provider[];
    };
  };
}

export const MediaWatch = ({ watchProviders }: MediaWatchProps) => (
  <div className="flex w-full flex-col items-start gap-4">
    <Prose>
      <h2>Providers</h2>
    </Prose>

    {watchProviders?.US ? (
      <div className="flex flex-col gap-4 md:flex-row md:flex-wrap">
        {watchProviders.US.flatrate ? (
          <MediaProviders
            providers={watchProviders.US.flatrate}
            title="stream"
          />
        ) : null}

        {watchProviders.US.ads ? (
          <MediaProviders providers={watchProviders.US.ads} title="ads" />
        ) : null}

        {watchProviders.US.buy ? (
          <MediaProviders providers={watchProviders.US.buy} title="buy" />
        ) : null}

        {watchProviders.US.rent ? (
          <MediaProviders providers={watchProviders.US.rent} title="rent" />
        ) : null}
      </div>
    ) : (
      <Empty>
        <EmptyHeader>
          <EmptyDescription>No providers available.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )}

    <aside>
      <Prose>
        <p>
          Data provided by{" "}
          <a href={urls.JustWatch} rel="noreferrer" target="_blank">
            <img
              alt="JustWatch"
              className="inline h-2.5 w-[70px] align-middle"
              src={urls.JustWatchLogo}
            />
          </a>
        </p>
      </Prose>
    </aside>
  </div>
);
