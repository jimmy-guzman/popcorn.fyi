/**
 * Formats a date string into a human-readable format.
 *
 * Uses UTC to prevent timezone shifts.
 *
 * @param  date - The date string in ISO (YYYY-MM-DD) or other valid formats.
 *
 * @returns The formatted date in a medium-length human-readable style.
 *
 * @throws {RangeError} If the date string is invalid.
 */
const dateFormatter = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeZone: "UTC",
});

export const date = (value: string): string =>
  dateFormatter.format(new Date(value));

export const year = (value: string) => new Date(value).getFullYear();
