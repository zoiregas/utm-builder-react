export const ON24_ALLOWED = new Set([
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
]);

export function buildOn24Url(urlString: string): string {
  const url = new URL(urlString);

  // Remove ALL utm_ params except ON24 supported ones
  for (const key of Array.from(url.searchParams.keys())) {
    if (key.startsWith("utm_") && !ON24_ALLOWED.has(key)) {
      url.searchParams.delete(key);
    }
  }
  return url.toString();
}