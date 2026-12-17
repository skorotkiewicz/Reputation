export const maxBadgeImageUrlLength = 2048;

/**
 * The browser loads this URL directly. Never fetch a badge owner's URL from the server.
 * @param {FormDataEntryValue | null} value
 * @returns {string | null | undefined} HTTPS URL, null when blank, or undefined when invalid.
 */
export function parseBadgeImageUrl(value) {
  if (value === null) return null;
  if (typeof value !== 'string') return undefined;
  const input = value.trim();
  if (!input) return null;
  if (
    input.length > maxBadgeImageUrlLength ||
    !/^https:\/\//i.test(input) ||
    // oxlint-disable-next-line no-control-regex -- Reject control characters that URL parsing can strip.
    /[\s\u0000-\u001f\u007f]/.test(input)
  ) {
    return undefined;
  }
  try {
    const url = new URL(input);
    if (
      url.protocol !== 'https:' ||
      url.username ||
      url.password ||
      url.href.length > maxBadgeImageUrlLength
    ) {
      return undefined;
    }
    return url.href;
  } catch {
    return undefined;
  }
}
