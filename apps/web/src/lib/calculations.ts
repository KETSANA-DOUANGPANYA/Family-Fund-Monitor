import { format, parseISO } from "date-fns";
import type { Fund, Transaction } from "../types/api";

export function transactionDelta(tx: Transaction): number {
  if (tx.status !== "confirmed") return 0;
  switch (tx.type) {
    case "contribution":
      return tx.amount_lak;
    case "withdrawal":
    case "expense":
    case "refund":
      return -tx.amount_lak;
    case "adjustment":
      return tx.amount_lak;
  }
}

export function summarizeFund(fund: Fund, transactions: Transaction[]) {
  const confirmed = transactions.filter((tx) => tx.status === "confirmed");
  const contributions = confirmed.filter((tx) => tx.type === "contribution");
  const currentAmount = fund.starting_amount_lak + confirmed.reduce((sum, tx) => sum + transactionDelta(tx), 0);
  const progressPercent = fund.goal_amount_lak > 0 ? (currentAmount / fund.goal_amount_lak) * 100 : 0;
  const remainingAmount = Math.max(fund.goal_amount_lak - currentAmount, 0);
  const lastContributionAt = contributions.at(-1)?.transaction_date ?? null;
  const contributorCount = new Set(contributions.map((tx) => tx.contributor_id ?? tx.public_display_name ?? tx.id)).size;
  return {
    confirmed_contributions: contributions.reduce((sum, tx) => sum + tx.amount_lak, 0),
    confirmed_outflows: confirmed
      .filter((tx) => tx.type !== "contribution")
      .reduce((sum, tx) => sum + tx.amount_lak, 0),
    current_amount: currentAmount,
    remaining_amount: remainingAmount,
    progress_percent: progressPercent,
    progress_bar_percent: Math.min(progressPercent, 100),
    contributor_count: contributorCount,
    confirmed_transaction_count: confirmed.length,
    average_contribution: contributions.length ? contributions.reduce((sum, tx) => sum + tx.amount_lak, 0) / contributions.length : 0,
    largest_contribution: Math.max(0, ...contributions.map((tx) => tx.amount_lak)),
    last_contribution_at: lastContributionAt,
    days_remaining: fund.target_date ? Math.ceil((new Date(fund.target_date).getTime() - Date.now()) / 86_400_000) : null,
    monthly_total: contributions.reduce((sum, tx) => sum + tx.amount_lak, 0)
  };
}

export function monthlyContributionSeries(transactions: Transaction[]): { month: string; total: number }[] {
  const totalsByMonth = new Map<string, number>();
  transactions
    .filter((tx) => tx.status === "confirmed" && tx.type === "contribution")
    .forEach((tx) => {
      const key = format(parseISO(tx.transaction_date), "yyyy-MM");
      totalsByMonth.set(key, (totalsByMonth.get(key) ?? 0) + tx.amount_lak);
    });
  return [...totalsByMonth.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, total]) => ({ month: format(parseISO(`${key}-01`), "MMM yyyy"), total }));
}

export interface ContributorTotal {
  name: string;
  total: number;
  count: number;
}

export function contributorSummary(transactions: Transaction[]): ContributorTotal[] {
  const totals = new Map<string, ContributorTotal>();
  transactions
    .filter((tx) => tx.status === "confirmed" && tx.type === "contribution")
    .forEach((tx) => {
      const key = tx.public_display_name ?? "ບໍ່ລະບຸ";
      const existing = totals.get(key) ?? { name: key, total: 0, count: 0 };
      existing.total += tx.amount_lak;
      existing.count += 1;
      totals.set(key, existing);
    });
  return [...totals.values()].sort((a, b) => b.total - a.total);
}
