import type { Product } from '~/types/models';

export interface DisplayPrice {
  price: number;
  /** Regular price when a discount applies, else `null`. */
  compareAt: number | null;
  discountPercent: number | null;
}

/** Mirrors the API pricing rules (`products/pricing.ts`) for display. */
export function displayPrice(product: Pick<Product, 'price' | 'discountPrice'>): DisplayPrice {
  const regular = Number(product.price) || 0;
  const discount = Number(product.discountPrice ?? 0) || 0;
  const valid = discount > 0 && discount < regular;
  return {
    price: valid ? discount : regular,
    compareAt: valid ? regular : null,
    // A tiny discount still shows as 1%, never as 0%.
    discountPercent: valid ? Math.max(1, Math.round(((regular - discount) / regular) * 100)) : null,
  };
}

/** Product images: main first, then the gallery, de-duplicated. */
export function productImages(product: { mainImage: string; gallery?: string[] }): string[] {
  return [...new Set([product.mainImage, ...(product.gallery ?? [])].filter(Boolean))];
}

export interface TextBlock {
  kind: 'paragraph' | 'list';
  lines: string[];
}

/** The dashboard's plain text: lines starting with "-" become bullet points. */
export function textBlocks(text: string | null | undefined): TextBlock[] {
  const blocks: TextBlock[] = [];
  for (const raw of (text ?? '').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const bullet = /^[-•*]\s*(.+)$/.exec(line);
    const kind = bullet ? 'list' : 'paragraph';
    const last = blocks.at(-1);
    if (bullet && last?.kind === 'list') last.lines.push(bullet[1]!);
    else blocks.push({ kind, lines: [bullet ? bullet[1]! : line] });
  }
  return blocks;
}
