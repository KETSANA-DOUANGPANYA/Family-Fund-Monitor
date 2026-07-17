import { apiEnvelopeSchema, announcementSchema, fundSchema, milestoneSchema, settingSchema, summarySchema, transactionSchema, type Announcement, type Fund, type Milestone, type Setting, type Transaction } from "../types/api";
import { announcements, contributors, milestones, seededFunds, settings, transactions } from "./mockData";

const baseUrl = import.meta.env.VITE_PUBLIC_API_BASE_URL?.trim();
const useMock = !baseUrl || baseUrl.includes("REPLACE_ME");

async function fetchJson<T>(url: string, schema: { parse: (value: unknown) => { data: T } }) {
  const response = await fetch(url);
  const payload = await response.json();
  return schema.parse(payload).data;
}

export async function getSettings(): Promise<Setting[]> {
  if (useMock) return settings.filter((setting) => setting.is_public);
  return fetchJson(`${baseUrl}?action=settings`, apiEnvelopeSchema(settingSchema.array()));
}

export async function getFunds(): Promise<Fund[]> {
  if (useMock) return seededFunds.map((fund) => ({ ...fund }));
  return fetchJson(`${baseUrl}?action=funds`, apiEnvelopeSchema(fundSchema.array()));
}

export async function getFund(slug: string): Promise<Fund | undefined> {
  if (useMock) return seededFunds.find((fund) => fund.slug === slug);
  const data = await fetchJson(`${baseUrl}?action=fund&slug=${encodeURIComponent(slug)}`, apiEnvelopeSchema(fundSchema.nullable()));
  return data ?? undefined;
}

export async function getTransactions(fundId: string): Promise<Transaction[]> {
  if (useMock) return transactions.filter((tx) => tx.fund_id === fundId);
  return fetchJson(`${baseUrl}?action=transactions&fundId=${encodeURIComponent(fundId)}`, apiEnvelopeSchema(transactionSchema.array()));
}

export async function getMilestones(fundId: string): Promise<Milestone[]> {
  if (useMock) return milestones.filter((item) => item.fund_id === fundId);
  return fetchJson(`${baseUrl}?action=milestones&fundId=${encodeURIComponent(fundId)}`, apiEnvelopeSchema(milestoneSchema.array()));
}

export async function getAnnouncements(fundId: string): Promise<Announcement[]> {
  if (useMock) return announcements.filter((item) => item.fund_id === fundId && item.published);
  return fetchJson(`${baseUrl}?action=announcements&fundId=${encodeURIComponent(fundId)}`, apiEnvelopeSchema(announcementSchema.array()));
}

export async function getSummary() {
  if (useMock) {
    const activeFundCount = seededFunds.filter((fund) => fund.status === "active").length;
    const completedFundCount = seededFunds.filter((fund) => fund.status === "completed").length;
    const totalGoalAmountLak = seededFunds.reduce((sum, fund) => sum + fund.goal_amount_lak, 0);
    const totalCollectedAmountLak = seededFunds.reduce((sum, fund) => sum + (fund.summary?.current_amount ?? 0), 0);
    return { activeFundCount, completedFundCount, totalGoalAmountLak, totalCollectedAmountLak, contributorCount: contributors.length, lastSyncAt: new Date().toISOString() };
  }
  return fetchJson(`${baseUrl}?action=summary`, apiEnvelopeSchema(summarySchema));
}
