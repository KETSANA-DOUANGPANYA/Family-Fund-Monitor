import { format } from "date-fns";

export const laLocale = undefined;

export function formatLak(amount: number): string {
  return `${amount.toLocaleString("en-US")} ກີບ`;
}

export function formatLakCompact(amount: number): string {
  if (amount >= 1_000_000_000) return `${Math.round(amount / 1_000_000_000)} ຕື້ກີບ`;
  if (amount >= 1_000_000) return `${Math.round(amount / 1_000_000)} ລ້ານກີບ`;
  if (amount >= 1_000) return `${Math.round(amount / 1_000)} ພັນກີບ`;
  return formatLak(amount);
}

export function formatLaoDate(isoDate: string): string {
  const date = new Date(isoDate);
  return Number.isNaN(date.getTime()) ? isoDate : format(date, "d MMM yyyy");
}

export function formatDateTime(isoDateTime: string): string {
  const date = new Date(isoDateTime);
  return Number.isNaN(date.getTime()) ? isoDateTime : format(date, "d MMM yyyy HH:mm");
}
