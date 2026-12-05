import { render, screen } from "@/testing/utils";

import { MediaProviders } from "./media-providers";

describe(MediaProviders, () => {
  it("should render the heading and no providers for an empty list", async () => {
    await render(<MediaProviders providers={[]} title="buy" />);

    expect(screen.getByRole("heading", { name: "Buy" })).toBeInTheDocument();
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });

  it("should list each provider that has a logo", async () => {
    const providers = [
      { logo_path: "/logo1.jpg", provider_id: 1, provider_name: "Provider1" },
      { provider_id: 2, provider_name: "Provider2" },
      { logo_path: "/logo3.jpg", provider_id: 3, provider_name: "Provider3" },
    ];

    await render(<MediaProviders providers={providers} title="stream" />);

    expect(screen.getByRole("list", { name: "Stream" }).children).toHaveLength(
      2,
    );
    expect(screen.getByText("Provider1")).toBeInTheDocument();
    expect(screen.getByText("Provider3")).toBeInTheDocument();
  });

  it("should fall back to a generic name when the provider has none", async () => {
    await render(
      <MediaProviders
        providers={[{ logo_path: "/logo.jpg", provider_id: 1 }]}
        title="rent"
      />,
    );

    expect(screen.getByText("Unknown provider")).toBeInTheDocument();
  });
});
