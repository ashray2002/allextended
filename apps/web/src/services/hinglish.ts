/**
 * AllExtended: Devanagari -> casual Roman Hinglish, the way people type on WhatsApp.
 * Deletes the silent inherent vowel ("देखते" -> "dekhte", not "dekhate").
 * Words already in Latin letters (English inside Hindi speech) pass through untouched.
 * Runs on the device; no text leaves it.
 */
const CONS: Record<string, string> = {
  "क": "k", "ख": "kh", "ग": "g", "घ": "gh", "ङ": "n", "च": "ch", "छ": "chh", "ज": "j", "झ": "jh", "ञ": "n",
  "ट": "t", "ठ": "th", "ड": "d", "ढ": "dh", "ण": "n", "त": "t", "थ": "th", "द": "d", "ध": "dh", "न": "n",
  "प": "p", "फ": "ph", "ब": "b", "भ": "bh", "म": "m", "य": "y", "र": "r", "ल": "l", "व": "v", "श": "sh",
  "ष": "sh", "स": "s", "ह": "h", "ळ": "l", "क़": "q", "ख़": "kh", "ग़": "g", "ज़": "z", "ड़": "d", "ढ़": "rh",
  "फ़": "f", "य़": "y",
};
const VOW: Record<string, string> = {
  "अ": "a", "आ": "aa", "इ": "i", "ई": "ee", "उ": "u", "ऊ": "oo", "ऋ": "ri", "ए": "e", "ऐ": "ai",
  "ओ": "o", "औ": "au", "ऑ": "o", "ऍ": "e",
};
const MATRA: Record<string, string> = {
  "ा": "a", "ि": "i", "ी": "ee", "ु": "u", "ू": "oo", "ृ": "ri", "े": "e", "ै": "ai", "ो": "o",
  "ौ": "au", "ॉ": "o", "ॅ": "e",
};
const NUKTA = "़", VIRAMA = "्";
const COMMON: Record<string, string> = {
  "है": "hai", "हैं": "hain", "में": "mein", "मैं": "main", "नहीं": "nahi", "यह": "yeh", "वह": "woh",
  "कि": "ki", "की": "ki", "तो": "toh", "हाँ": "haan", "हां": "haan", "क्या": "kya", "और": "aur",
  "कर": "kar", "पर": "par", "एक": "ek", "हम": "hum", "तुम": "tum", "आप": "aap", "कहाँ": "kahan",
  "यहाँ": "yahan", "वहाँ": "wahan", "ठीक": "theek", "मुझे": "mujhe", "हमें": "hamein", "उन्हें": "unhein",
  "इसमें": "ismein", "उसमें": "usmein", "चलिए": "chaliye", "कीजिए": "kijiye", "ज़िंदगी": "zindagi",
};

type Unit = { c: string | null; v: string; schwa: boolean };

function units(word: string): Unit[] {
  const out: Unit[] = [];
  const ch = Array.from(word);
  for (let i = 0; i < ch.length; i++) {
    let c = ch[i];
    if (ch[i + 1] === NUKTA) { c += NUKTA; i++; }
    if (CONS[c] !== undefined) {
      const nxt = ch[i + 1] ?? "";
      if (nxt === VIRAMA) { out.push({ c: CONS[c], v: "", schwa: false }); i++; continue; }
      if (MATRA[nxt] !== undefined) { out.push({ c: CONS[c], v: MATRA[nxt], schwa: false }); i++; }
      else out.push({ c: CONS[c], v: "a", schwa: true });
      continue;
    }
    if (VOW[c] !== undefined) { out.push({ c: null, v: VOW[c], schwa: false }); continue; }
    if (c === "ं" || c === "ँ") { if (out.length) out[out.length - 1].v += "n"; continue; }
    if (c === "ः") { if (out.length) out[out.length - 1].v += "h"; continue; }
    out.push({ c, v: "", schwa: false });
  }
  return out;
}

function schwaDelete(u: Unit[]): Unit[] {
  const n = u.length;
  if (n > 1 && u[n - 1].schwa) u[n - 1].v = "";
  for (let k = n - 2; k > 0; k--) {
    const x = u[k];
    if (!x.schwa || x.v !== "a") continue;
    const nxt = u[k + 1];
    if (u[k - 1].v !== "" && nxt.c !== null && nxt.v !== "") x.v = "";
  }
  return u;
}

export function wordToHinglish(w: string): string {
  if (COMMON[w]) return COMMON[w];
  let s = schwaDelete(units(w)).map((x) => (x.c ?? "") + x.v).join("");
  s = s.replace(/[०-९]/g, (d) => String("०१२३४५६७८९".indexOf(d)));
  s = s.replace(/aa$/, "a");
  if (s.length > 3) s = s.replace(/ee$/, "i");
  s = s.replace(/([kgjtdpbsh])v/g, "$1w").replace(/ie$/, "iye").replace(/ue$/, "uye");
  return s;
}

/** Convert every Devanagari word in a caption to Roman Hinglish; keep English words, numbers and punctuation. */
export function toHinglish(text: string): string {
  return text.replace(/[\u0900-\u0963\u0966-\u097F]+/g, (m) => wordToHinglish(m)).replace(/\u0964/g, ".");
}

export const hasDevanagari = (text: string) => /[ऀ-ॿ]/.test(text);
