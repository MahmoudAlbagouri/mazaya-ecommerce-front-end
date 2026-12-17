/** Same rules as the API (`validators.decorator.ts`): Arabic digits are fine. */
export const toLatinDigits = (value: string): string =>
  value.replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) & 0xf));

const SAUDI_MOBILE = /^(?:\+966|00966|966)?0?(5\d{8})$/;

/** `+9665XXXXXXXX` from any spelling, or `null` when it is not a Saudi mobile. */
export function normalizeSaudiMobile(phone: string): string | null {
  const match = SAUDI_MOBILE.exec(toLatinDigits(phone).replace(/[^\d+]/g, ''));
  return match ? `+966${match[1]}` : null;
}

/** `050 123 4567`, the way people write it; other numbers stay as they are. */
export function displayPhone(phone: string | null | undefined): string {
  const mobile = normalizeSaudiMobile(phone ?? '');
  if (!mobile) return phone ?? '';
  const local = `0${mobile.slice(4)}`;
  return `${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
}

/** Digits-only international number for wa.me links. */
export function whatsappNumber(phone: string | null | undefined): string | null {
  if (!phone) return null;
  return (normalizeSaudiMobile(phone) ?? toLatinDigits(phone)).replace(/\D/g, '').replace(/^00/, '') || null;
}

export function whatsappLink(phone: string | null | undefined, text = ''): string | null {
  const number = whatsappNumber(phone);
  return number ? `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ''}` : null;
}
