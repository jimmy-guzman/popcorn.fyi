import { http, HttpResponse } from "msw";
import { useState } from "react";

import { movieProvidersOptions } from "@/data/movie/details.providers";
import { server } from "@/testing/mocks/server";
import { render, screen } from "@/testing/utils";

import { WatchProviders } from "./watch-providers";

const ProviderTab = () => {
  const [open, setOpen] = useState(true);

  return (
    <>
      <button
        onClick={() => {
          setOpen(!open);
        }}
        type="button"
      >
        Toggle offers
      </button>
      {open && <WatchProviders options={movieProvidersOptions(550)} />}
    </>
  );
};

describe(WatchProviders, () => {
  it("should load offers on a return visit after a provider outage", async () => {
    server.use(
      http.get("*/_serverFn/*", () =>
        HttpResponse.text("Unavailable", { status: 503 }),
      ),
    );
    const { user } = await render(<ProviderTab />);

    await expect(
      screen.findByText("Watch providers are temporarily unavailable."),
    ).resolves.toBeVisible();
    await user.click(screen.getByRole("button", { name: "Toggle offers" }));

    server.use(
      http.get("*/_serverFn/*", () =>
        HttpResponse.json({
          result: {
            results: {
              US: { flatrate: [{ provider_id: 8, provider_name: "Netflix" }] },
            },
          },
        }),
      ),
    );
    await user.click(screen.getByRole("button", { name: "Toggle offers" }));

    await expect(screen.findByText("Netflix")).resolves.toBeVisible();
  });
});
