import config from "~/config.toml";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Generates `/.well-known/security.txt` (RFC 9116).
 *
 * `Expires` is the build date at midnight UTC plus `site.security.expiresAfterDays`,
 * capped at "a year less a day": the same date next year, minus one day
 * (2026-12-16 → 2027-12-15). Each deploy pushes the expiry forward, so a site
 * left unbuilt that long signals that its contact may be stale.
 */
export async function GET() {
  const { contact, expiresAfterDays } = config.site.security;
  if (
    !contact ||
    !Number.isInteger(expiresAfterDays) ||
    expiresAfterDays <= 0
  ) {
    throw new Error(
      "config.toml [site.security] needs `contact` and a positive integer `expiresAfterDays`",
    );
  }

  const now = new Date();
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  const day = now.getUTCDate();

  const requested = Date.UTC(year, month, day) + expiresAfterDays * MS_PER_DAY;
  // Date.UTC rolls an impossible date forward: 29 Feb in a non-leap year
  // becomes 1 Mar, so the day before it is 28 Feb.
  const yearLessADay = Date.UTC(year + 1, month, day) - MS_PER_DAY;
  const expires = new Date(Math.min(requested, yearLessADay));

  const body = [
    `Contact: ${contact}`,
    `Expires: ${expires.toISOString().replace(".000Z", "Z")}`,
    "",
  ].join("\n");

  return new Response(body);
}
