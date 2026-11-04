import { callHmrcApi } from "@/lib/hmrc/client";

export interface HmrcBusiness {
  businessId: string;
  typeOfBusiness: "self-employment" | "uk-property" | "foreign-property";
  tradingName?: string;
}

// Lists the self-employment/property businesses HMRC has linked to this NINO, so the
// user can pick which one TaxCorn files quarterly updates for. A NINO with no
// businesses registered (or not yet signed up for MTD ITSA) returns an empty list.
// See https://developer.service.hmrc.gov.uk/api-documentation/docs/api/service/business-details-api/1.0
export async function listHmrcBusinesses(userId: string, incomingRequest: Request, nino: string): Promise<HmrcBusiness[]> {
  const res = await callHmrcApi(userId, incomingRequest, `/individuals/business/details/${encodeURIComponent(nino)}/list`);
  if (!res.ok) return [];
  const body = await res.json().catch(() => ({}));
  const list = Array.isArray(body.businesses) ? body.businesses : [];
  return list.map((b: { businessId: string; typeOfBusiness: HmrcBusiness["typeOfBusiness"]; tradingName?: string }) => ({
    businessId: b.businessId,
    typeOfBusiness: b.typeOfBusiness,
    tradingName: b.tradingName,
  }));
}

export interface QuarterlyUpdateResult {
  ok: boolean;
  errors?: { code: string; message: string }[];
}

// Submits a self-employment period summary (quarterly update) via HMRC's Income Tax
// (MTD) API: POST /individuals/business/self-employment/{nino}/{businessId}/period.
// See https://developer.service.hmrc.gov.uk/api-documentation/docs/api/service/self-employment-business-api/1.0
export async function submitQuarterlyUpdateToHmrc(
  userId: string,
  incomingRequest: Request,
  nino: string,
  businessId: string,
  params: { periodFrom: string; periodTo: string; turnover: number; otherIncome: number; expenses: Record<string, number> }
): Promise<QuarterlyUpdateResult> {
  const res = await callHmrcApi(
    userId,
    incomingRequest,
    `/individuals/business/self-employment/${encodeURIComponent(nino)}/${encodeURIComponent(businessId)}/period`,
    {
      method: "POST",
      body: JSON.stringify({
        periodDates: { periodStartDate: params.periodFrom, periodEndDate: params.periodTo },
        periodIncome: { turnover: params.turnover, other: params.otherIncome },
        periodExpenses: params.expenses,
      }),
    }
  );

  if (res.status === 200 || res.status === 201) return { ok: true };

  const body = await res.json().catch(() => ({}));
  const errors = Array.isArray(body.errors)
    ? body.errors.map((e: { code?: string; message?: string }) => ({ code: e.code ?? "UNKNOWN", message: e.message ?? "HMRC rejected the update." }))
    : [{ code: body.code ?? "UNKNOWN", message: body.message ?? "HMRC rejected the update." }];
  return { ok: false, errors };
}
