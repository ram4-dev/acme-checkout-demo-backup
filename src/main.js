import { finalPrice } from "./pricing.js";

const basePriceInput = document.querySelector("#basePrice");
const totalDisplay = document.querySelector("#totalDisplay");
const warning = document.querySelector("#warning");
const reportBtn = document.querySelector("#reportBtn");
const reportStatus = document.querySelector("#reportStatus");
const couponInputs = document.querySelectorAll('input[name="coupon"]');

function selectedDiscountPercent() {
  const checked = document.querySelector('input[name="coupon"]:checked');
  return checked ? Number(checked.value) : 0;
}

function formatUsd(amount) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

function updateTotal() {
  const base = Number(basePriceInput.value);
  const discount = selectedDiscountPercent();

  if (!Number.isFinite(base) || base < 0) {
    totalDisplay.textContent = "—";
    warning.hidden = true;
    return;
  }

  let total;
  try {
    total = finalPrice(base, discount);
  } catch {
    totalDisplay.textContent = "—";
    warning.hidden = true;
    return;
  }

  totalDisplay.textContent = formatUsd(total);

  const expected = base - (base * discount) / 100;
  const looksWrong = discount > 0 && total > base;
  warning.hidden = !looksWrong;
  warning.dataset.expected = formatUsd(expected);
  warning.dataset.actual = formatUsd(total);
}

async function reportBug() {
  reportBtn.disabled = true;
  reportStatus.hidden = false;
  reportStatus.className = "status loading";
  reportStatus.textContent = "Opening a GitHub issue and handing it to Foreman…";

  const basePrice = Number(basePriceInput.value);
  const discountPercent = selectedDiscountPercent();
  const actual = finalPrice(basePrice, discountPercent);
  const expected = basePrice - (basePrice * discountPercent) / 100;

  try {
    const response = await fetch("/api/report-bug", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        basePrice,
        discountPercent,
        expected,
        actual,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error ?? "Could not create the issue");
    }

    reportStatus.className = "status success";
    reportStatus.innerHTML = `Issue <a href="${data.issueUrl}" target="_blank" rel="noreferrer">#${data.issueNumber}</a> created with the <code>factory</code> label. Foreman should pick it up shortly.`;
  } catch (error) {
    reportStatus.className = "status error";
    reportStatus.textContent =
      error instanceof Error ? error.message : "Something went wrong.";
    reportBtn.disabled = false;
  }
}

basePriceInput.addEventListener("input", updateTotal);
for (const input of couponInputs) {
  input.addEventListener("change", updateTotal);
}
reportBtn.addEventListener("click", reportBug);

updateTotal();
