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

export interface CompanyDetails {
  companyNumber: string;
  name: string;
  status: string;
  incorporatedOn: string | null;
  registeredAddress: string;
  sicCodes: string[];
  nextAccountsPeriodStart: string | null;
  nextAccountsPeriodEnd: string | null;
  hasFiledAccountsBefore: boolean;
  directors: { name: string }[];
}

function chAuthHeader() {
  const apiKey = process.env.COMPANIES_HOUSE_API_KEY;
  if (!apiKey) {
    throw new Error("COMPANIES_HOUSE_API_KEY is not set. Register for a free key at developer.company-information.service.gov.uk.");
  }
  return { Authorization: "Basic " + Buffer.from(`${apiKey}:`).toString("base64") };
}

// Companies House lists officers as "SURNAME, Forenames"; the accounts want "Forenames Surname".
function formatOfficerName(raw: string): string {
  const [surname, forenames] = raw.split(",").map((s) => s.trim());
  const title = (s: string) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  return forenames ? `${title(forenames)} ${title(surname)}` : title(surname);
}

export async function getCompanyDetails(companyNumber: string): Promise<CompanyDetails> {
  const headers = chAuthHeader();
  const base = `https://api.company-information.service.gov.uk/company/${encodeURIComponent(companyNumber)}`;

  const [profileRes, officersRes] = await Promise.all([
    fetch(base, { headers }),
    fetch(`${base}/officers?items_per_page=50`, { headers }),
  ]);
  if (!profileRes.ok) throw new Error(`Companies House lookup failed (${profileRes.status})`);

  interface Profile {
    company_number: string;
    company_name: string;
    company_status: string;
    date_of_creation?: string;
    sic_codes?: string[];
    registered_office_address?: Record<string, string | undefined>;
    accounts?: {
      next_accounts?: { period_start_on?: string; period_end_on?: string };
      last_accounts?: { made_up_to?: string };
    };
  }
  const profile = (await profileRes.json()) as Profile;

  interface Officer {
    name: string;
    officer_role: string;
    resigned_on?: string;
  }
  const officers: Officer[] = officersRes.ok ? ((await officersRes.json()).items ?? []) : [];

  const a = profile.registered_office_address ?? {};
  const registeredAddress = [a.address_line_1, a.address_line_2, a.locality, a.region, a.postal_code]
    .filter(Boolean)
    .join(", ");

  return {
    companyNumber: profile.company_number,
    name: profile.company_name,
    status: profile.company_status,
    incorporatedOn: profile.date_of_creation ?? null,
    registeredAddress,
    sicCodes: profile.sic_codes ?? [],
    nextAccountsPeriodStart: profile.accounts?.next_accounts?.period_start_on ?? null,
    nextAccountsPeriodEnd: profile.accounts?.next_accounts?.period_end_on ?? null,
    hasFiledAccountsBefore: !!profile.accounts?.last_accounts?.made_up_to,
    directors: officers
      .filter((o) => o.officer_role.includes("director") && !o.resigned_on)
      .map((o) => ({ name: formatOfficerName(o.name) })),
  };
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
