import { callHmrcApi } from "@/lib/hmrc/client";

export interface VatReturnBoxes {
  periodKey: string;
  vatDueSales: number;
  vatDueAcquisitions: number;
  totalVatDue: number;
  vatReclaimedCurrPeriod: number;
  netVatDue: number;
  totalValueSalesExVAT: number;
  totalValuePurchasesExVAT: number;
  totalValueGoodsSuppliedExVAT: number;
  totalAcquisitionsExVAT: number;
}

export interface HmrcVatSubmitResult {
  ok: boolean;
  formBundleNumber?: string;
  chargeRefNumber?: string;
  processingDate?: string;
  errors?: { code: string; message: string }[];
}

// Submits a VAT return via HMRC's MTD VAT API: POST /organisations/vat/{vrn}/returns.
// See https://developer.service.hmrc.gov.uk/api-documentation/docs/api/service/vat-api/1.0
export async function submitVatReturnToHmrc(
  userId: string,
  incomingRequest: Request,
  vrn: string,
  boxes: VatReturnBoxes
): Promise<HmrcVatSubmitResult> {
  const res = await callHmrcApi(userId, incomingRequest, `/organisations/vat/${encodeURIComponent(vrn)}/returns`, {
    method: "POST",
    body: JSON.stringify({ ...boxes, finalised: true }),
  });

  const body = await res.json().catch(() => ({}));

  if (res.status === 201) {
    return {
      ok: true,
      formBundleNumber: body.formBundleNumber,
      chargeRefNumber: body.chargeRefNumber,
      processingDate: body.processingDate,
    };
  }

  // HMRC error responses are either a single {code, message} or {errors: [...]}.
  const errors = Array.isArray(body.errors)
    ? body.errors.map((e: { code?: string; message?: string }) => ({ code: e.code ?? "UNKNOWN", message: e.message ?? "HMRC rejected the submission." }))
    : [{ code: body.code ?? "UNKNOWN", message: body.message ?? "HMRC rejected the submission." }];

  return { ok: false, errors };
}
