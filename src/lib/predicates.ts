import { isNumber } from "remeda";

export const hasKey =
  <K extends string>(key: K) =>
  <T extends Partial<Record<K, unknown>>>(
    item: T,
  ): item is Record<K, number> & T =>
    isNumber(item[key]);

export const hasId = hasKey("id");
