/**
 * Mask phone numbers partially to protect privacy while keeping fleet lines distinguishable.
 * Example: "938126768" -> "938 126 ***"
 * Non-numeric endpoints (e.g. "ter.ao.co") are preserved as service identifiers.
 */
export function maskPhoneNumber(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "—";

  const digitsOnly = trimmed.replace(/[^\d]/g, "");
  const isPhone = /^\+?\d[\d\s-]{5,}$/.test(trimmed);

  if (!isPhone) {
    return trimmed;
  }

  if (digitsOnly.length >= 9) {
    const p1 = digitsOnly.slice(0, 3);
    const p2 = digitsOnly.slice(3, 6);
    return `${p1} ${p2} ***`;
  }

  if (digitsOnly.length >= 6) {
    const p1 = digitsOnly.slice(0, 3);
    return `${p1} ***`;
  }

  return `${digitsOnly.slice(0, 2)}***`;
}

function formatGroupedNumber(value: number, decimals: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  const isNegative = safe < 0;
  const fixed = Math.abs(safe).toFixed(decimals);
  const [intPart, decPart] = fixed.split(".");
  const groupedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const sign = isNegative ? "-" : "";
  return decPart !== undefined ? `${sign}${groupedInt},${decPart}` : `${sign}${groupedInt}`;
}

/**
 * Format currency in Angolan Kwanza (AOA / Kz) with deterministic dot thousands & comma decimal (e.g. 3.607,40 Kz)
 */
export function formatAoa(value: number): string {
  return `${formatGroupedNumber(value, 2)} Kz`;
}

/**
 * Format UTT values with 2 decimals
 */
export function formatUtt(value: number): string {
  return formatGroupedNumber(value, 2);
}

/**
 * Format integer counts with thousand separator (e.g. 1.047)
 */
export function formatInteger(value: number): string {
  return formatGroupedNumber(Math.round(Number.isFinite(value) ? value : 0), 0);
}

/**
 * Format decimal numbers (e.g. daily average 28,3)
 */
export function formatDecimal(value: number, decimals = 1): string {
  return formatGroupedNumber(value, decimals);
}

/**
 * Format percentage (e.g. 56,3%)
 */
export function formatPercent(value: number, decimals = 1): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `${formatDecimal(safe, decimals)}%`;
}

/**
 * Format YYYY-MM-DD to DD/MM/YYYY
 */
export function formatDatePt(isoDate: string): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate || "—";
  const [y, m, d] = isoDate.split("-");
  return `${d}/${m}/${y}`;
}

/**
 * Format YYYY-MM-DD to compact DD/MM
 */
export function formatDateShort(isoDate: string): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate || "—";
  const [, m, d] = isoDate.split("-");
  return `${d}/${m}`;
}

/**
 * Format KB data volumes cleanly for display while preserving original fidelity
 */
export function formatDataVolume(kb: number): string {
  if (kb >= 1024 * 1024) {
    return `${formatDecimal(kb / (1024 * 1024), 2)} GB`;
  }
  if (kb >= 1024) {
    return `${formatDecimal(kb / 1024, 1)} MB`;
  }
  return `${formatInteger(kb)} KB`;
}
