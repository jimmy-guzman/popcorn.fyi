/** A failed TMDB request. `status` is TMDB's HTTP status, and is absent when no response arrived. */
export class TmdbError extends Error {
  readonly status: number | undefined;

  constructor(
    status: number | undefined,
    statusMessage: string | undefined,
    options?: ErrorOptions,
  ) {
    const reply = `TMDB responded ${status ?? "without a response"}`;

    super(
      statusMessage === undefined ? reply : `${reply}: ${statusMessage}`,
      options,
    );
    this.name = "TmdbError";
    this.status = status;
  }
}
