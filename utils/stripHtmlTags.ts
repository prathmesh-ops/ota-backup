/**
 * Removes HTML tags from a string
 * @param html - The HTML string to strip tags from
 * @returns The string with HTML tags removed
 */
export function stripHtmlTags(html: string): string {
  return html.replace(/<[^>]*>?/gm, '');
}
