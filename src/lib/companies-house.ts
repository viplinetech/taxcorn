/**
 * Companies House public "Search companies" API - the typeahead source behind
 * competitors' company-name-suggestion fields. This is Companies House, not HMRC;
 * HMRC has no public company lookup API. Free to use, rate-limited (600 requests per
 * 5 minutes per key as of writing - Companies House may adjust this).
 *
 * Get a key: https://developer.company-information.service.gov.uk -> sign in ->
 * "Manage applications" -> create a REST API application -> copy the API key.
 * Auth is HTTP Basic with the key as username and an empty password.
 */

export interface CompanySearchResult {
  companyNumber: string;
  title: string;
  status: string;
  addressSnippet: string;
}

export async function searchCompanies(query: string): Promise<CompanySearchResult[]> {
  const apiKey = process.env.COMPANIES_HOUSE_API_KEY;
  if (!apiKey) {
    throw new Error("COMPANIES_HOUSE_API_KEY is not set. Register for a free key at developer.company-information.service.gov.uk.");
  }

  const url = new URL("https://api.company-information.service.gov.uk/search/companies");
  url.searchParams.set("q", query);
  url.searchParams.set("items_per_page", "8");

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: "Basic " + Buffer.from(`${apiKey}:`).toString("base64"),
    },
  });

  if (!res.ok) {
    throw new Error(`Companies House search failed (${res.status})`);
  }

  const data = await res.json();
  interface RawItem {
    company_number: string;
    title: string;
    company_status: string;
    address_snippet?: string;
  }
  return ((data.items ?? []) as RawItem[]).map((item) => ({
    companyNumber: item.company_number,
    title: item.title,
    status: item.company_status,
    addressSnippet: item.address_snippet ?? "",
  }));
}
