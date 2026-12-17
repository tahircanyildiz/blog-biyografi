/**
 * Deneyimde geçen şirketlerin resmi adresleri. Admin'de yalnız şirket adı
 * giriliyor; adres burada tutulur ki "Hakkımda", "Deneyim", JSON-LD
 * (`worksFor`) ve llms.txt aynı bağlantıyı versin. "Calling AI" adı başka
 * ürünlerle karışabildiği için arama motorları ve yapay zekâ asistanları
 * doğru şirketi ancak alan adı ve Wikidata kaydıyla eşleştirebiliyor.
 */
export interface CompanyInfo {
  name: string;
  url: string;
  sameAs?: string[];
}

const COMPANIES: CompanyInfo[] = [
  {
    name: "Calling AI",
    url: "https://callingai.app",
    sameAs: [
      "https://www.wikidata.org/wiki/Q141920087",
      "https://www.linkedin.com/company/calling-ai",
    ],
  },
  { name: "Sirius AI Tech", url: "https://siriusaitech.com" },
];

const normalize = (value: string) => value.trim().toLocaleLowerCase("tr-TR");

export function findCompany(name: string | null | undefined): CompanyInfo | undefined {
  if (!name) return undefined;
  const key = normalize(name);
  return COMPANIES.find((company) => normalize(company.name) === key);
}

export type TextPart = string | { text: string; href: string };

/**
 * Metinde geçen şirket adlarının her birinin İLK geçtiği yeri bağlantıya
 * çevirir ("Calling AI'da" → [Calling AI]'da). Aynı adı her geçtiği yerde
 * bağlamak okuru yormuyor, yalnız ilk geçiş yeterli. `used` aynı sayfadaki
 * birden çok paragraf arasında paylaşılır.
 */
export function linkCompanies(text: string, used: Set<string> = new Set()): TextPart[] {
  let parts: TextPart[] = [text];

  for (const company of COMPANIES) {
    if (used.has(company.name)) continue;
    const next: TextPart[] = [];
    let linked = false;

    for (const part of parts) {
      if (linked || typeof part !== "string") {
        next.push(part);
        continue;
      }
      const index = part.indexOf(company.name);
      if (index === -1) {
        next.push(part);
        continue;
      }
      if (index > 0) next.push(part.slice(0, index));
      next.push({ text: company.name, href: company.url });
      const rest = part.slice(index + company.name.length);
      if (rest) next.push(rest);
      linked = true;
    }

    if (linked) used.add(company.name);
    parts = next;
  }

  return parts;
}
