import { DOMParser } from "@xmldom/xmldom";

const IX_NS = "http://www.xbrl.org/2013/inlineXBRL";
export const MAX_IXBRL_BYTES = 5 * 1024 * 1024;

export interface IxbrlCheck {
  ok: boolean;
  errors: string[];
}

// A structural sanity check on an uploaded inline XBRL document. It confirms the file is
// well-formed XHTML that really contains tagged facts and a taxonomy reference; it does
// NOT validate the facts against the taxonomy, which only HMRC's service can do.
export function validateIxbrl(content: string, label: string, expectedUtrOrNumber?: string): IxbrlCheck {
  const errors: string[] = [];

  if (Buffer.byteLength(content, "utf8") > MAX_IXBRL_BYTES) {
    return { ok: false, errors: [`${label} is larger than 5MB.`] };
  }

  const problems: string[] = [];
  let doc: Document | null = null;
  try {
    doc = new DOMParser({
      onError: (_level: string, msg: string) => {
        problems.push(msg);
      },
    }).parseFromString(content, "text/xml") as unknown as Document;
  } catch {
    doc = null;
  }

  if (!doc || problems.length || !doc.documentElement) {
    return { ok: false, errors: [`${label} is not well-formed XHTML. Save it as XHTML or iXBRL from your accounts software.`] };
  }

  if (doc.documentElement.localName !== "html") {
    errors.push(`${label} must be an XHTML document (root element <html>).`);
  }

  const all = Array.from(doc.getElementsByTagName("*"));
  const facts = all.filter((n) => n.namespaceURI === IX_NS && (n.localName === "nonFraction" || n.localName === "nonNumeric"));
  if (facts.length === 0) {
    errors.push(`${label} contains no inline XBRL tags. It looks like a plain document, not an iXBRL file.`);
  }

  const hasSchemaRef = all.some((n) => n.localName === "schemaRef");
  if (!hasSchemaRef) errors.push(`${label} has no taxonomy reference (link:schemaRef).`);

  if (expectedUtrOrNumber && !content.includes(expectedUtrOrNumber)) {
    errors.push(`${label} does not mention ${expectedUtrOrNumber}. Check it belongs to this company.`);
  }

  return { ok: errors.length === 0, errors };
}
