import { useQuery } from "@tanstack/react-query";
import { getAnnouncements, getFund, getFunds, getMilestones, getSettings, getSummary, getTransactions } from "../lib/client";
import { summarizeFund } from "../lib/calculations";

export function useSettings() {
  return useQuery({ queryKey: ["settings"], queryFn: getSettings, staleTime: 300_000 });
}
export function useFunds() {
  return useQuery({ queryKey: ["funds"], queryFn: getFunds, staleTime: 120_000 });
}
export function useSummary() {
  return useQuery({ queryKey: ["summary"], queryFn: getSummary, staleTime: 120_000 });
}
export function useFund(slug: string) {
  return useQuery({
    queryKey: ["fund", slug],
    queryFn: async () => {
      const fund = await getFund(slug);
      if (!fund) return undefined;
      const [txs, milestoneList, noticeList] = await Promise.all([getTransactions(fund.id), getMilestones(fund.id), getAnnouncements(fund.id)]);
      return { ...fund, summary: summarizeFund(fund, txs), transactions: txs, milestones: milestoneList, announcements: noticeList };
    },
    staleTime: 90_000
  });
}
