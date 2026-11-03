import { createHash } from "crypto";
import { DOMParser, type Element as XmlElement } from "@xmldom/xmldom";
import { C14nCanonicalization } from "xml-crypto";
import type { CT600Data, GovTalkCredentials } from "./types";
import { buildIRenvelope, IRMARK_PLACEHOLDER } from "./xml-builder";

const ENVELOPE_NS = "http://www.govtalk.gov.uk/CM/envelope";

const LIVE_URL = "https://transaction-engine.tax.service.gov.uk/submission";
const TEST_URL = "https://test-transaction-engine.tax.service.gov.uk/submission";

export interface GovTalkError {
  raisedBy?: string;
  code: string;
  type?: string;
  message: string;
  location?: string;
}

export interface SubmitAck {
  ok: boolean;
  correlationId?: string;
  pollUrl?: string;
  pollIntervalSeconds?: number;
  errors?: GovTalkError[];
  rawResponse: string;
}

export type PollState =
  | { state: "pending"; pollUrl: string; pollIntervalSeconds?: number }
  | { state: "accepted"; messages: string[]; rawResponse: string }
  | { state: "rejected"; errors: GovTalkError[]; rawResponse: string };

function isLive(): boolean {
  return process.env.HMRC_CT_ENV === "production";
}

function submissionUrl(): string {
  return process.env.HMRC_CT_SUBMISSION_URL || (isLive() ? LIVE_URL : TEST_URL);
}

// Recognition testing against the External Test Service uses the plain class with
// GatewayTest=1. Set HMRC_CT_TIL=true only for Test-in-Live runs (-TIL suffix).
function messageClass(): string {
  return process.env.HMRC_CT_TIL === "true" ? "HMRC-CT-CT600-TIL" : "HMRC-CT-CT600";
}

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// HMRC verifies the IRmark: SHA-1 over the inclusive C14N 1.0 form of the Body, with
// the IRmark element itself removed, base64 encoded. The bytes hashed must match the
// bytes sent exactly, so the envelope is built compactly with no formatting whitespace.
export function computeIRmark(irEnvelopeWithoutMark: string): string {
  const body = `<Body xmlns="${ENVELOPE_NS}">${irEnvelopeWithoutMark}</Body>`;
  const doc = new DOMParser().parseFromString(body, "text/xml");
  const canonical = new C14nCanonicalization().process(doc.documentElement as unknown as Node, {
    ancestorNamespaces: [],
  } as never);
  return createHash("sha1").update(canonical, "utf8").digest("base64");
}

function messageDetails(opts: { qualifier: string; fn: string; correlationId?: string; transactionId?: string }): string {
  return (
    `<MessageDetails>` +
    `<Class>${messageClass()}</Class>` +
    `<Qualifier>${opts.qualifier}</Qualifier>` +
    `<Function>${opts.fn}</Function>` +
    (opts.transactionId ? `<TransactionID>${esc(opts.transactionId)}</TransactionID>` : "") +
    `<CorrelationID>${esc(opts.correlationId ?? "")}</CorrelationID>` +
    `<Transformation>XML</Transformation>` +
    `<GatewayTest>${isLive() ? "0" : "1"}</GatewayTest>` +
    `</MessageDetails>`
  );
}

function requireVendorId(): string {
  const id = process.env.HMRC_CT_VENDOR_ID;
  if (!id) {
    throw new Error("HMRC_CT_VENDOR_ID is not set. HMRC issues a vendor ID when your software is registered for CT online filing.");
  }
  return id;
}

// Accounts and computations must be supplied as real iXBRL - prepared by the company's
// accountant or accounting software - never auto-generated for a live submission. A
// generated fallback here would risk filing accounts that aren't properly tagged
// against the current taxonomy. The caller is responsible for requiring an upload.
export function buildSubmissionEnvelope(data: CT600Data, credentials: GovTalkCredentials): string {
  if (!data.computationsIxbrl || !data.accountsIxbrl) {
    throw new Error("Accounts and tax computation iXBRL are required for submission and must be uploaded, not generated.");
  }
  const irEnvelope = buildIRenvelope(data, data.computationsIxbrl, data.accountsIxbrl);
  const mark = computeIRmark(irEnvelope.replace(IRMARK_PLACEHOLDER, ""));
  const body = irEnvelope.replace(IRMARK_PLACEHOLDER, `<IRmark Type="generic">${mark}</IRmark>`);

  return (
    `<?xml version="1.0" encoding="UTF-8"?>` +
    `<GovTalkMessage xmlns="${ENVELOPE_NS}">` +
    `<EnvelopeVersion>2.0</EnvelopeVersion>` +
    `<Header>` +
    messageDetails({ qualifier: "request", fn: "submit" }) +
    `<SenderDetails><IDAuthentication><SenderID>${esc(credentials.gatewayUserId)}</SenderID>` +
    `<Authentication><Method>clear</Method><Role>principal</Role><Value>${esc(credentials.gatewayPassword)}</Value></Authentication>` +
    `</IDAuthentication></SenderDetails>` +
    `</Header>` +
    `<GovTalkDetails>` +
    `<Keys><Key Type="UTR">${esc(data.utr)}</Key></Keys>` +
    `<TargetDetails><Organisation>HMRC</Organisation></TargetDetails>` +
    `<ChannelRouting><Channel><URI>${esc(requireVendorId())}</URI>` +
    `<Product>${esc(process.env.HMRC_CT_PRODUCT || "TaxCorn")}</Product>` +
    `<Version>${esc(process.env.HMRC_CT_VERSION || "1.0")}</Version></Channel></ChannelRouting>` +
    `</GovTalkDetails>` +
    `<Body>${body}</Body>` +
    `</GovTalkMessage>`
  );
}

function pollEnvelope(correlationId: string, fn: "submit" | "delete", qualifier: "poll" | "request"): string {
  return (
    `<?xml version="1.0" encoding="UTF-8"?>` +
    `<GovTalkMessage xmlns="${ENVELOPE_NS}">` +
    `<EnvelopeVersion>2.0</EnvelopeVersion>` +
    `<Header>${messageDetails({ qualifier, fn, correlationId })}</Header>` +
    `<GovTalkDetails><Keys/></GovTalkDetails>` +
    `</GovTalkMessage>`
  );
}

async function postXml(url: string, xml: string): Promise<{ status: number; text: string }> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "text/xml; charset=utf-8" },
    body: xml,
    signal: AbortSignal.timeout(30_000),
  });
  return { status: res.status, text: await res.text() };
}

function parse(xml: string) {
  // Malformed XML (e.g. an HTML error page from a gateway) must not throw out of the route.
  let doc: ReturnType<DOMParser["parseFromString"]>;
  try {
    doc = new DOMParser({ onError: () => {} }).parseFromString(xml, "text/xml");
  } catch {
    doc = new DOMParser().parseFromString("<empty/>", "text/xml");
  }
  const all = (name: string) => Array.from(doc.getElementsByTagName("*")).filter((n) => n.localName === name);
  const first = (name: string) => all(name)[0]?.textContent?.trim() || undefined;
  return { all, first };
}

function readErrors(xml: string): GovTalkError[] {
  const { all } = parse(xml);
  const read = (node: XmlElement, name: string) =>
    Array.from(node.getElementsByTagName("*")).find((n) => n.localName === name)?.textContent?.trim();

  const errors = all("Error").map((e) => ({
    raisedBy: read(e, "RaisedBy"),
    code: read(e, "Number") ?? "UNKNOWN",
    type: read(e, "Type"),
    message: read(e, "Text") ?? "HMRC reported an error.",
    location: read(e, "Location"),
  }));
  return errors.length ? errors : [{ code: "UNKNOWN", message: "HMRC rejected the message without details." }];
}

export async function submitCT600ToHmrc(data: CT600Data, credentials: GovTalkCredentials): Promise<SubmitAck> {
  const { status, text } = await postXml(submissionUrl(), buildSubmissionEnvelope(data, credentials));
  if (status !== 200) {
    return { ok: false, errors: [{ code: String(status), message: `HMRC returned HTTP ${status}.` }], rawResponse: text };
  }

  const { first, all } = parse(text);
  const qualifier = first("Qualifier");
  if (qualifier === "error") return { ok: false, errors: readErrors(text), rawResponse: text };

  const endpoint = all("ResponseEndPoint")[0];
  const interval = Number(endpoint?.getAttribute("PollInterval"));
  return {
    ok: true,
    correlationId: first("CorrelationID"),
    pollUrl: endpoint?.textContent?.trim() || submissionUrl(),
    pollIntervalSeconds: Number.isFinite(interval) && interval > 0 ? interval : undefined,
    rawResponse: text,
  };
}

// One poll. Poll and delete messages carry no credentials, so nothing sensitive is
// needed to check on a submission later.
export async function pollCT600Submission(correlationId: string, pollUrl: string): Promise<PollState> {
  const { status, text } = await postXml(pollUrl, pollEnvelope(correlationId, "submit", "poll"));
  if (status !== 200) {
    return { state: "rejected", errors: [{ code: String(status), message: `HMRC returned HTTP ${status}.` }], rawResponse: text };
  }

  const { first, all } = parse(text);
  const qualifier = first("Qualifier");

  if (qualifier === "acknowledgement") {
    const endpoint = all("ResponseEndPoint")[0];
    const interval = Number(endpoint?.getAttribute("PollInterval"));
    return {
      state: "pending",
      pollUrl: endpoint?.textContent?.trim() || pollUrl,
      pollIntervalSeconds: Number.isFinite(interval) && interval > 0 ? interval : undefined,
    };
  }

  const finalUrl = all("ResponseEndPoint")[0]?.textContent?.trim() || pollUrl;
  await postXml(finalUrl, pollEnvelope(correlationId, "delete", "request")).catch(() => {});

  if (qualifier === "error") return { state: "rejected", errors: readErrors(text), rawResponse: text };

  const messages = all("Message").map((n) => n.textContent?.trim() ?? "").filter(Boolean);
  return { state: "accepted", messages, rawResponse: text };
}
