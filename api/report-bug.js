const DEFAULT_REPO = "ram4-dev/acme-checkout-demo-backup";

function couponLabel(discountPercent) {
  if (discountPercent === 20) return "SAVE20";
  if (discountPercent === 50) return "HALF";
  return `${discountPercent}% off`;
}

function buildIssueBody({ basePrice, discountPercent, expected, actual }) {
  const coupon = couponLabel(discountPercent);
  return `## What happened

I was checking out on the storefront and applied coupon **${coupon}**. The total **went up** instead of down.

## Steps

1. Open the checkout page.
2. Set subtotal to **$${basePrice.toFixed(2)}**.
3. Select **${coupon}** (${discountPercent}% off).
4. Look at **Total due**.

## Expected

**$${expected.toFixed(2)}** (price after ${discountPercent}% off).

## Actual

**$${actual.toFixed(2)}**.

## Context

Reported via the **Report to Factory** button on the live checkout UI.
`;
}

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ error: "Method not allowed" });
  }

  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO ?? DEFAULT_REPO;

  if (!token) {
    return response.status(503).json({
      error: "GITHUB_TOKEN is not configured on the deployment.",
    });
  }

  let payload;
  try {
    payload = typeof request.body === "string" ? JSON.parse(request.body) : request.body;
  } catch {
    return response.status(400).json({ error: "Invalid JSON body" });
  }

  const basePrice = Number(payload?.basePrice);
  const discountPercent = Number(payload?.discountPercent);
  const expected = Number(payload?.expected);
  const actual = Number(payload?.actual);

  if (
    !Number.isFinite(basePrice) ||
    !Number.isFinite(discountPercent) ||
    !Number.isFinite(expected) ||
    !Number.isFinite(actual)
  ) {
    return response.status(400).json({ error: "Missing or invalid report fields" });
  }

  const [owner, name] = repo.split("/");
  if (!(owner && name)) {
    return response.status(500).json({ error: "Invalid GITHUB_REPO" });
  }

  const title = `Coupon ${couponLabel(discountPercent)} increases checkout total`;
  const body = buildIssueBody({ basePrice, discountPercent, expected, actual });

  const createResponse = await fetch(
    `https://api.github.com/repos/${owner}/${name}/issues`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      body: JSON.stringify({
        title,
        body,
        labels: ["factory", "bug"],
      }),
    }
  );

  const issue = await createResponse.json();

  if (!createResponse.ok) {
    return response.status(502).json({
      error: issue.message ?? "GitHub API rejected the issue create request",
    });
  }

  return response.status(200).json({
    issueNumber: issue.number,
    issueUrl: issue.html_url,
  });
}
