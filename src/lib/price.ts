/** Read the authoritative tax-inclusive amount; never relabel the net price. */
export function taxIncluded(note: string): number {
  const match = note.match(/税込\s*[¥￥]?\s*([\d,]+)/);
  if (!match) throw new Error(`Missing tax-inclusive amount: ${note}`);
  return Number(match[1].replaceAll(",", ""));
}
export function yen(amount: number): string {
  return `¥${amount.toLocaleString("ja-JP")}`;
}
