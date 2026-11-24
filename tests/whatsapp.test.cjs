const test = require("node:test");
const assert = require("node:assert/strict");
const { buildWhatsAppMessage, buildWhatsAppUrl } = require("../.tmp-test/orders.js");

const base = {
  reference: "BSB-2026-0042",
  name: "John Banda",
  phone: "0991234567",
  area: "Lilongwe",
  address: "Near the community ground, Area 25",
  items: [
    { name: "Nike sneakers", size: "42", colour: "Black", quantity: 1, unitPrice: 45000 },
    { name: "Polo t-shirt", size: "L", colour: "Navy", quantity: 2, unitPrice: 15000 },
  ],
  subtotal: 75000,
  deliveryFee: null,
  total: 75000,
  gpsUrl: "https://www.google.com/maps?q=-13.9626,33.7741",
};

test("builds the full message in the specified order", () => {
  const message = buildWhatsAppMessage(base);
  assert.match(message, /^Hello BELLO\$HXT by Brongman!/);
  assert.match(message, /Order reference: BSB-2026-0042/);
  assert.match(message, /Name: John Banda/);
  assert.match(message, /Phone: 0991234567/);
  assert.match(message, /Nike sneakers — Size 42 · Black\n1 × MWK 45,000 = MWK 45,000/);
  assert.match(message, /Delivery: To be confirmed/);
  assert.match(message, /Total: MWK 75,000/);
  assert.match(message, /LOCATION\nhttps:\/\/www\.google\.com\/maps/);
  assert.match(message, /Thank you\.$/);
});

test("omits optional customer and location blocks", () => {
  const message = buildWhatsAppMessage({ ...base, gpsUrl: null, altPhone: null, customerMapUrl: null });
  assert.doesNotMatch(message, /Alt phone/);
  assert.doesNotMatch(message, /LOCATION/);
});

test("shortens only the item list when the encoded body is long", () => {
  const items = Array.from({ length: 20 }, (_, index) => ({
    name: `Very long product name number ${index} with a condition note`,
    size: "L",
    colour: "Charcoal",
    quantity: 2,
    unitPrice: 45000,
  }));
  const message = buildWhatsAppMessage({ ...base, items, subtotal: 1_800_000, total: 1_800_000 });
  assert.match(message, /See saved order BSB-2026-0042 — 40 items\./);
  assert.doesNotMatch(message, /Very long product name/);
  assert.match(message, /Order reference: BSB-2026-0042/);
  assert.match(message, /Total: MWK 1,800,000/);
  assert.ok(encodeURIComponent(message).length < 1500);
});

test("builds an encoded wa.me URL with the settings number", () => {
  const url = buildWhatsAppUrl("+265 99 478 1386", "Hello there & welcome");
  assert.match(url, /^https:\/\/wa\.me\/265994781386\?text=/);
  assert.match(url, /Hello%20there%20%26%20welcome/);
});
