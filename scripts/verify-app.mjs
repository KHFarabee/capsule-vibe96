/**
 * Automated End-to-End Functional & Security Verification Suite
 * Run against a running Capsule server:
 *   BASE_URL=https://capsule-vibe96.vercel.app SEED_DEMO_PASSWORD="<password>" npm test
 */

const BASE_URL = (process.env.BASE_URL || "http://localhost:3000").replace(
  /\/$/,
  ""
);
const DEMO_EMAIL = process.env.DEMO_EMAIL || "studio@vibe96.co";
const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD || "";

function assert(cond, msg) {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`);
  }
}

async function main() {
  console.log(`\n✦ Running Capsule E2E Verification against ${BASE_URL}\n`);

  // 1. Landing page SSR & Security Headers (allowing Vibe96 framing)
  const homeRes = await fetch(`${BASE_URL}/`);
  assert(homeRes.status === 200, `Home returned ${homeRes.status}`);
  assert(
    homeRes.headers.get("x-content-type-options") === "nosniff",
    "Missing X-Content-Type-Options: nosniff"
  );
  const csp = homeRes.headers.get("content-security-policy") || "";
  assert(
    csp.includes("https://vibe96.com"),
    "CSP frame-ancestors must allow https://vibe96.com"
  );
  assert(!homeRes.headers.get("x-powered-by"), "X-Powered-By should be hidden");
  const homeHtml = await homeRes.text();
  assert(homeHtml.includes("Unwrapping Ritual"), "Hero headline missing");
  console.log("  ✓ Landing page SSR, Vibe96 framing CSP & security headers");

  // 2. Dynamic OpenGraph Social Preview Image
  const ogRes = await fetch(`${BASE_URL}/c/paris-escape-demo/opengraph-image`);
  assert(ogRes.status === 200, `OG image returned ${ogRes.status}`);
  assert(
    (ogRes.headers.get("content-type") || "").includes("image/png"),
    "OG image content-type is not image/png"
  );
  const ogBytes = (await ogRes.arrayBuffer()).byteLength;
  assert(ogBytes > 5000, `OG image too small (${ogBytes} bytes)`);
  console.log(`  ✓ Dynamic OpenGraph preview image (${ogBytes} bytes PNG)`);

  // 3. Seeded Demo Showcase API
  const demosRes = await fetch(`${BASE_URL}/api/capsules?scope=demos`);
  assert(demosRes.status === 200, `Demos API returned ${demosRes.status}`);
  const { capsules: demos } = await demosRes.json();
  assert(demos.length >= 4, `Expected >= 4 demos, got ${demos.length}`);
  console.log(`  ✓ Seeded showcase demos loaded (${demos.length} demos)`);

  // 4. Unauthenticated mutating routes must return 401
  const unauthCreate = await fetch(`${BASE_URL}/api/capsules`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ recipientName: "Test" }),
  });
  assert(
    unauthCreate.status === 401,
    `Unauthenticated POST /api/capsules should be 401, got ${unauthCreate.status}`
  );
  const unauthCheckout = await fetch(`${BASE_URL}/api/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tier: "LUXURY_SINGLE" }),
  });
  assert(
    unauthCheckout.status === 401,
    `Unauthenticated POST /api/checkout should be 401, got ${unauthCheckout.status}`
  );
  console.log("  ✓ Unauthenticated mutating endpoints enforce 401 auth");

  // 5. Credential Login Auth + Dashboard Access
  if (!DEMO_PASSWORD) {
    throw new Error(
      "Set SEED_DEMO_PASSWORD in the environment to run authenticated E2E tests."
    );
  }
  const authRes = await fetch(`${BASE_URL}/api/auth`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "login",
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
    }),
  });
  assert(authRes.status === 200, `Credential login failed (${authRes.status})`);
  const setCookie = authRes.headers.get("set-cookie") || "";
  assert(setCookie.includes("capsule_session="), "Missing session cookie");
  const cookieHeader = setCookie.split(";")[0];

  const dashRes = await fetch(`${BASE_URL}/dashboard`, {
    headers: { Cookie: cookieHeader },
  });
  assert(dashRes.status === 200, `Dashboard returned ${dashRes.status}`);
  console.log("  ✓ Credential sign-in & authenticated /dashboard load");

  // 6. Passcode-Protected Capsule Creation + Zero Secret Leakage Check
  const secretCode = "TOP-SECRET-GOLD-9999";
  const createRes = await fetch(`${BASE_URL}/api/capsules`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookieHeader,
    },
    body: JSON.stringify({
      theme: "midnight-velvet",
      foilStyle: "champagne-gold",
      soundscape: "warm-piano",
      waxMonogram: "QA",
      occasion: "Birthday",
      recipientName: "QA Recipient",
      senderName: "QA Sender",
      headline: "Private Locked Headline",
      message: "Top secret letter content that must not leak before unlock.",
      signature: "Love, QA",
      revealType: "GIFT_CODE",
      revealTitle: "Secret Voucher",
      revealValue: secretCode,
      revealSubtitle: "Redeem anywhere",
      revealCtaUrl: "javascript:alert(1)",
      passcode: "golden-key",
    }),
  });
  assert(createRes.status === 201, `Create capsule failed (${createRes.status})`);
  const { capsule: created } = await createRes.json();
  assert(
    created.revealCtaUrl === "",
    "Unsafe javascript: URL was NOT sanitized!"
  );

  // Public unauthenticated GET must REDACT secret letter & gift code
  const lockedGetRes = await fetch(`${BASE_URL}/api/capsules/${created.slug}`);
  assert(lockedGetRes.status === 200, "Locked GET failed");
  const { capsule: lockedView } = await lockedGetRes.json();
  assert(lockedView.hasPasscode === true, "Expected hasPasscode=true");
  assert(
    lockedView.revealValue === "" && lockedView.message === "",
    "SECURITY LEAK: Locked capsule exposed message or gift code!"
  );

  const lockedPageHtml = await (
    await fetch(`${BASE_URL}/c/${created.slug}`)
  ).text();
  assert(
    !lockedPageHtml.includes(secretCode),
    "SECURITY LEAK: Locked SSR HTML leaked secret gift code!"
  );

  // Wrong passcode rejected (403)
  const badPassRes = await fetch(
    `${BASE_URL}/api/capsules/${created.id}/interact`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "open", passcode: "wrong-key" }),
    }
  );
  assert(
    badPassRes.status === 403,
    `Expected 403 for wrong passcode, got ${badPassRes.status}`
  );

  // Correct passcode unlocks
  const goodPassRes = await fetch(
    `${BASE_URL}/api/capsules/${created.id}/interact`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "open", passcode: "golden-key" }),
    }
  );
  assert(goodPassRes.status === 200, "Correct passcode should unlock");
  const unlockedData = await goodPassRes.json();
  assert(
    unlockedData.capsule?.revealValue === secretCode,
    "Unlocked payload missing revealValue"
  );

  // Clean up test capsule as owner/admin
  const delRes = await fetch(`${BASE_URL}/api/capsules/${created.id}`, {
    method: "DELETE",
    headers: { Cookie: cookieHeader },
  });
  assert(delRes.status === 200, `Cleanup delete failed (${delRes.status})`);
  console.log(
    "  ✓ Bcrypt passcode redaction, XSS sanitization, server unlock & cleanup"
  );

  // 7. Stripe Webhook Fail-Closed Check
  const webhookRes = await fetch(`${BASE_URL}/api/webhooks/stripe`, {
    method: "POST",
    body: "{}",
  });
  assert(
    webhookRes.status === 503 || webhookRes.status === 400,
    `Stripe webhook should fail closed, got ${webhookRes.status}`
  );
  console.log("  ✓ Stripe webhook fails closed when unconfigured/unsigned");

  console.log("\n✦ ALL CAPSULE VERIFICATION CHECKS PASSED!\n");
}

main().catch((err) => {
  console.error("\n✖ Verification failed:", err.message);
  process.exit(1);
});
