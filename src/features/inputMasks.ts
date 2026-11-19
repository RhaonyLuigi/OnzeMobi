// Input filters applied while the user types. Each function receives the raw
// text from a TextInput and returns only what the field accepts, so invalid
// characters never appear instead of being rejected later on save.

/** Keeps digits only, optionally limited to `max` characters. */
export function onlyDigits(value: string, max?: number) {
  const digits = value.replace(/\D/g, "");
  return max === undefined ? digits : digits.slice(0, max);
}

/**
 * Decimal number typed in Brazilian or international style: digits plus a
 * single separator ("." or ","), with at most `decimals` digits after it.
 */
export function decimalInput(value: string, decimals = 1) {
  const cleaned = value.replace(/[^\d.,]/g, "");
  const separatorIndex = cleaned.search(/[.,]/);
  if (separatorIndex === -1) return cleaned;
  const integer = cleaned.slice(0, separatorIndex);
  const fraction = cleaned
    .slice(separatorIndex + 1)
    .replace(/[.,]/g, "")
    .slice(0, decimals);
  return `${integer}${cleaned[separatorIndex]}${fraction}`;
}

/** Converts "60,5" or "60.5" to a number (NaN when empty). */
export function parseDecimal(value: string) {
  return value.trim() === "" ? NaN : Number(value.replace(",", "."));
}

/**
 * 24h time mask: the user types digits only and the ":" appears by itself.
 * An hour starting with 3–9 becomes "03"–"09", and a minute starting with
 * 6–9 becomes "06"–"09", so every keystroke keeps a valid HH:MM prefix.
 */
export function timeMask(value: string) {
  const digits = value.replace(/\D/g, "");
  let out = "";
  for (const d of digits) {
    const n = Number(d);
    const len = out.replace(":", "").length;
    if (len === 0) out = n > 2 ? `0${d}` : d;
    else if (len === 1) {
      if (out === "2" && n > 3) continue; // hour 24–29 does not exist
      out += d;
    } else if (len === 2) out += n > 5 ? `:0${d}` : `:${d}`;
    else if (len === 3) out += d;
    if (out.replace(":", "").length >= 4) break;
  }
  return out;
}

/** Completes a partial time on blur: "7" → "07:00", "14:3" → "14:30". */
export function completeTime(value: string, fallback: string) {
  const digits = value.replace(/\D/g, "");
  if (!digits) return fallback;
  const hours = digits.slice(0, 2).padStart(2, "0");
  const minutes = digits.slice(2, 4).padEnd(2, "0");
  return `${hours}:${minutes}`;
}

/** Adds minutes to an "HH:MM" time, wrapping past midnight. */
export function addMinutes(time: string, minutes: number) {
  const [h, m] = time.split(":").map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return "--:--";
  const total = (((h * 60 + m + Math.round(minutes)) % 1440) + 1440) % 1440;
  const hh = String(Math.floor(total / 60)).padStart(2, "0");
  const mm = String(total % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

/** Letters and digits only, uppercased (charger codes such as ONZE001). */
export function alphanumericUpper(value: string, max?: number) {
  const cleaned = value.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return max === undefined ? cleaned : cleaned.slice(0, max);
}

/**
 * Brazilian plate typed position by position. Accepts both the Mercosul
 * format (ABC1D23) and the previous one (ABC1234), which still circulates:
 * 3 letters, 1 digit, 1 letter or digit, then 2 digits.
 */
export function plateMask(value: string) {
  let out = "";
  for (const ch of value.toUpperCase().replace(/[^A-Z0-9]/g, "")) {
    const pos = out.length;
    const isLetter = /[A-Z]/.test(ch);
    const isDigit = /[0-9]/.test(ch);
    if (pos < 3 && isLetter) out += ch;
    else if (pos === 3 && isDigit) out += ch;
    else if (pos === 4 && (isLetter || isDigit)) out += ch;
    else if (pos >= 5 && pos < 7 && isDigit) out += ch;
    if (out.length === 7) break;
  }
  return out;
}

export function isValidPlate(plate: string) {
  return /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(plate);
}

/**
 * Person names: letters (including accents), spaces, hyphen and apostrophe,
 * as in "Ana-Maria D'Ávila". Digits and other symbols are removed and
 * repeated spaces collapse into one.
 */
export function personName(value: string) {
  return value
    .replace(/[^A-Za-zÀ-ÖØ-öø-ÿ' -]/g, "")
    .replace(/ {2,}/g, " ")
    .replace(/^ /, "");
}

/** E-mail without spaces; validation happens with isValidEmail on save. */
export function emailInput(value: string) {
  return value.replace(/\s/g, "");
}

export function isValidEmail(value: string) {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value);
}
