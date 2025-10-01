export function stripHtml(html: string) {
  return html.replace(/<[^>]+>/g, " "); // Removes all HTML tags
}

export function truncateText(text: string, maxLength: number) {
  const cleanText = stripHtml(text); // Remove HTML tags first
  if (cleanText.length > maxLength) {
    return cleanText.substring(0, maxLength) + "...";
  }
  return cleanText;
}
