export function formatMWKAmount(amount: number | null | undefined) {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return "—";
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(amount);
}

export function formatMWK(amount: number | null | undefined) {
  return `MWK ${formatMWKAmount(amount)}`;
}

export function formatOrderDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Blantyre",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function formatLocalPhone(e164: string) {
  const digits = e164.replace(/\D/g, "");
  if (digits.startsWith("265")) return `0${digits.slice(3)}`;
  return e164;
}
