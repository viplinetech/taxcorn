/**
 * HMRC OAuth 2.0 configuration. All values come from environment variables set after
 * registering TaxCorn as a software vendor on the HMRC Developer Hub
 * (https://developer.service.hmrc.gov.uk) - this file never hardcodes credentials.
 *
 * TaxCorn must be registered and tested against the SANDBOX environment first, and pass
 * HMRC's Terminal Test / test-scenario suite for each API (VAT, ITSA) before HMRC grants
 * production credentials and lists TaxCorn on its recognised software list.
 */

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `${name} is not set. Register TaxCorn on the HMRC Developer Hub and add sandbox/production credentials before enabling live HMRC connections.`
    );
  }
  return value;
}

export function getHmrcConfig() {
  const baseUrl =
    process.env.HMRC_ENV === "production" ? requireEnv("HMRC_PRODUCTION_URL") : requireEnv("HMRC_SANDBOX_URL");

  return {
    baseUrl,
    clientId: requireEnv("HMRC_CLIENT_ID"),
    clientSecret: requireEnv("HMRC_CLIENT_SECRET"),
    redirectUri: requireEnv("HMRC_REDIRECT_URI"),
    // Scopes must match exactly what TaxCorn's HMRC application was approved for.
    // read/write:vat and read/write:self-assessment are the MTD scopes; extend this
    // list only after the corresponding API access has been granted in the dev hub.
    scopes: ["read:vat", "write:vat", "read:self-assessment", "write:self-assessment"],
  };
}

export function buildAuthorizeUrl(state: string) {
  const { baseUrl, clientId, redirectUri, scopes } = getHmrcConfig();
  const url = new URL(`${baseUrl}/oauth/authorize`);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("scope", scopes.join(" "));
  url.searchParams.set("state", state);
  return url.toString();
}
