import dns from "dns";

// Comprehensive list of disposable, temporary, and known-fake email domains
const DISPOSABLE_EMAIL_DOMAINS = new Set([
  "mailinator.com",
  "guerrillamail.com",
  "guerrillamail.net",
  "guerrillamail.org",
  "sharklasers.com",
  "grr.la",
  "pokemail.net",
  "spam4.me",
  "tempmail.com",
  "temp-mail.org",
  "temp-mail.io",
  "10minutemail.com",
  "10minutemail.net",
  "minutemail.com",
  "yopmail.com",
  "yopmail.fr",
  "yopmail.net",
  "cool.fr.nf",
  "jetable.fr.nf",
  "courriel.fr.nf",
  "moncourrier.fr.nf",
  "trashmail.com",
  "trashmail.net",
  "trashmail.me",
  "throwawaymail.com",
  "getnada.com",
  "nada.email",
  "dispostable.com",
  "maildrop.cc",
  "mailnesia.com",
  "fakeinbox.com",
  "fakemail.net",
  "mohmal.com",
  "emailondeck.com",
  "mintemail.com",
  "mytemp.email",
  "harakirimail.com",
  "incognitomail.org",
  "spamgourmet.com",
  "burnermail.io",
  "anonaddy.me",
  "mailsac.com",
  "inboxbear.com",
  "mailcatch.com",
  "moakt.com",
  "tmail.ws",
  "tmpmail.org",
  "tmpmail.net",
  "tempr.email",
  "discard.email",
  "dropmail.me",
  "crazymailing.com",
  "example.com",
  "example.org",
  "example.net",
  "test.com",
  "invalid.com",
  "localhost",
]);

const COMMON_DOMAIN_TYPOS: Record<string, string> = {
  "gmial.com": "gmail.com",
  "gmal.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gnail.com": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.cm": "gmail.com",
  "yaho.com": "yahoo.com",
  "yahooo.com": "yahoo.com",
  "yhoo.com": "yahoo.com",
  "hotmal.com": "hotmail.com",
  "hotmial.com": "hotmail.com",
  "outlok.com": "outlook.com",
  "outllok.com": "outlook.com",
};

const STRICT_EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

export interface EmailValidationResult {
  valid: boolean;
  normalizedEmail: string;
  reason?: string;
}

/**
 * Validates that an email is syntactically valid, not a typo, not a disposable/temp domain,
 * and that its domain has active DNS MX records (free, zero-API-key real-domain verification).
 */
export async function validateRealEmail(rawEmail: string): Promise<EmailValidationResult> {
  const email = (rawEmail || "").trim().toLowerCase();

  if (!email || email.length > 254 || !STRICT_EMAIL_REGEX.test(email)) {
    return {
      valid: false,
      normalizedEmail: email,
      reason: "Please enter a valid email address (e.g. name@gmail.com).",
    };
  }

  const [localPart, domain] = email.split("@");
  if (!localPart || !domain || localPart.length > 64 || !domain.includes(".")) {
    return {
      valid: false,
      normalizedEmail: email,
      reason: "Please enter a valid email address.",
    };
  }

  // Catch common domain typos before hitting DNS
  if (COMMON_DOMAIN_TYPOS[domain]) {
    return {
      valid: false,
      normalizedEmail: email,
      reason: `Did you mean "${localPart}@${COMMON_DOMAIN_TYPOS[domain]}"? Please check your email spelling.`,
    };
  }

  // Block disposable / temporary / fake email providers
  if (DISPOSABLE_EMAIL_DOMAINS.has(domain)) {
    return {
      valid: false,
      normalizedEmail: email,
      reason: "Temporary or disposable email addresses are not allowed. Please use your real email.",
    };
  }

  // Verify DNS MX records (free check that the domain can actually receive email)
  try {
    const mxRecords = await Promise.race([
      dns.promises.resolveMx(domain),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("MX_TIMEOUT")), 3500)
      ),
    ]);

    if (!Array.isArray(mxRecords) || mxRecords.length === 0) {
      return {
        valid: false,
        normalizedEmail: email,
        reason: "This email domain does not accept emails. Please use a valid email address.",
      };
    }

    // Reject null MX (RFC 7505: exchange === "" or ".")
    const hasValidExchange = mxRecords.some(
      (rec) => rec.exchange && rec.exchange !== "."
    );
    if (!hasValidExchange) {
      return {
        valid: false,
        normalizedEmail: email,
        reason: "This email domain cannot receive emails. Please use a real email address.",
      };
    }
  } catch (err: unknown) {
    const code = (err as { code?: string; message?: string })?.code;
    const msg = (err as { message?: string })?.message;

    // Only allow through on transient DNS timeout so real users aren't blocked by flaky local DNS;
    // reject NXDOMAIN / ENODATA / ENOTFOUND immediately as fake/non-existent domain.
    if (msg !== "MX_TIMEOUT" && code !== "EAI_AGAIN") {
      return {
        valid: false,
        normalizedEmail: email,
        reason: "This email domain does not exist or cannot receive mail. Please enter a real email.",
      };
    }
  }

  return { valid: true, normalizedEmail: email };
}
