import { defaultContent } from "./defaults";
import type { ContentOverrides, SiteContent } from "./types";

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" && value !== null && !Array.isArray(value)
  );
}

/**
 * Layers saved overrides on top of the shipped defaults.
 *
 * Objects merge key by key, so adding a new field to the content model in code
 * shows up for the owners without wiping what they have already saved. Arrays
 * replace outright, because merging two lists item by item would scramble any
 * list they have reordered, added to, or trimmed down.
 *
 * Takes unknown rather than ContentOverrides on purpose. Saved content was
 * written by whichever version of the model was deployed at the time, so a
 * stored list item can be missing a field that is now required. Sanitizing on
 * the way back out is what fills those gaps, and typing the input any tighter
 * would make every new content field a build failure until the saved file
 * happened to catch up.
 */
export function mergeContent(overrides: unknown): SiteContent {
  if (!overrides) return defaultContent;
  return mergeValue(defaultContent, overrides) as SiteContent;
}

function mergeValue(base: unknown, override: unknown): unknown {
  if (override === undefined || override === null) return base;

  if (Array.isArray(override)) return override;

  if (isPlainObject(base) && isPlainObject(override)) {
    const result: Record<string, unknown> = { ...base };
    for (const key of Object.keys(override)) {
      result[key] = mergeValue(base[key], override[key]);
    }
    return result;
  }

  return override;
}

/**
 * Strips anything identical to the default so we only persist real edits. Keeps
 * the stored document small and lets unedited copy keep tracking the code.
 */
export function diffContent(next: SiteContent): ContentOverrides {
  return (diffValue(defaultContent, next) ?? {}) as ContentOverrides;
}

function diffValue(base: unknown, next: unknown): unknown {
  if (Array.isArray(next)) {
    return JSON.stringify(base) === JSON.stringify(next) ? undefined : next;
  }

  if (isPlainObject(base) && isPlainObject(next)) {
    const result: Record<string, unknown> = {};
    for (const key of Object.keys(next)) {
      const diffed = diffValue(base[key], next[key]);
      if (diffed !== undefined) result[key] = diffed;
    }
    return Object.keys(result).length > 0 ? result : undefined;
  }

  return base === next ? undefined : next;
}
