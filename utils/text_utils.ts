export function formatText(text: unknown): string {
  if (typeof text !== "string") return "";
  return encodeURIComponent(text.toLowerCase().replace(/ /g, "_"));
}



export function slugify(name: string, id: number) {
  return `${name
    ?.toLowerCase()
    .replace(/\?/g, "")   // remove only the "?" character
    .replace(/\s+/g, "-")  // replace spaces with hyphens
  }-${id}`;
}

export function extractIdFromSlug(slug: any): number | any {
  if (!slug || typeof slug !== 'string') return null;

  const parts = slug.split('-');
  const id = parts[parts.length - 1];
  const parsedId = parseInt(id, 10);

  return isNaN(parsedId) ? null : parsedId;
}
export function decodeHTMLEntities(str:any) {
  const txt = document.createElement("textarea");
  txt.innerHTML = str;
  return txt.value;
}

export function getFormattedName(safeInput: string): string {
  let words: string[] = [];
  const input = String(safeInput); 
  if (input?.includes("-")) {
    const parts = input.split("-");
    if (!isNaN(Number(parts[parts.length - 1]))) {
      parts.pop(); // remove trailing ID
    }
    words = parts;
  } else if (input && input?.includes("_")) {
    words = input?.split("_");
  } else {
    words = [input];
  }

  // Title Case each word
  return words
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function toTitleCase(name: string): string {
  return name
    .trim()
    .split(/\s+/) // split by any space(s)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

export function extractPlainText(input:any) {
  return input
    // Remove all toast.error function calls and JS syntax
    .replace(/toast\.error\s*\([^)]*\)/g, '')
    // Remove any remaining quotes, parentheses, semicolons, etc.
    .replace(/["();]/g, '')
    // Replace newlines, tabs, multiple spaces with a single space
    .replace(/[\n\r\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    // Trim leading/trailing whitespace
    .trim();
}

