/**
 * House style for any model output a person will read.
 *
 * Generated text that reads as machine-written loses trust with the
 * officers it is for, and the strongest tells are typographic: dashes
 * joining clauses, stacked qualifiers, headline-style sentences.
 */
export const PLAIN_STYLE =
  "\n\nStyle: plain, direct English, the way a capable colleague writes. " +
  "Do not use em dashes or en dashes to join clauses; use a comma, colon " +
  "or full stop instead. No filler, no hype, no rhetorical flourishes.";

/**
 * Display-side cleanup for text generated before PLAIN_STYLE existed.
 * Only clause-joining dashes are touched; numeric ranges ("0.58–0.62")
 * and empty-value placeholders are left alone.
 */
export function plainText(text: string): string {
  return text
    .replace(/\s+—\s+/g, ", ")
    .replace(/(\p{L})—(\p{L})/gu, "$1, $2")
    .replace(/,\s*,/g, ",");
}
