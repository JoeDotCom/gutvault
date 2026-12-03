import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";
import { defaultLocale } from "./config";

type Messages = Record<string, unknown>;

const isPlainObject = (value: unknown): value is Messages =>
  typeof value === "object" && value !== null && !Array.isArray(value);

// Recursively overlay `override` on `base`, so keys missing from a locale
// fall back to the default-language value instead of breaking the UI.
function mergeMessages(base: Messages, override: Messages): Messages {
  const result: Messages = { ...base };
  for (const [key, value] of Object.entries(override)) {
    const baseValue = result[key];
    result[key] =
      isPlainObject(baseValue) && isPlainObject(value)
        ? mergeMessages(baseValue, value)
        : value;
  }
  return result;
}

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;

  // Ensure that a valid locale is used
  if (!locale || !routing.locales.includes(locale as "en" | "el")) {
    locale = routing.defaultLocale;
  }

  const messages = (await import(`../../messages/${locale}.json`))
    .default as Messages;

  if (locale === defaultLocale) {
    return { locale, messages };
  }

  const fallback = (await import(`../../messages/${defaultLocale}.json`))
    .default as Messages;

  return { locale, messages: mergeMessages(fallback, messages) };
});
