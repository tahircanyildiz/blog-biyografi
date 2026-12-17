import type { TextPart } from "@/lib/companies";

/** `linkCompanies` çıktısını düz metin + şirket bağlantıları olarak çizer. */
export function CompanyText({ parts }: { parts: TextPart[] }) {
  return (
    <>
      {parts.map((part, index) =>
        typeof part === "string" ? (
          part
        ) : (
          <a key={index} href={part.href} className="text-link" target="_blank" rel="noopener">
            {part.text}
          </a>
        )
      )}
    </>
  );
}
