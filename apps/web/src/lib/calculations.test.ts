import { describe, expect, it } from "vitest";
import { formatLak, formatLakCompact } from "./format";
import { publicContributorName } from "./privacy";
import { summarizeFund, transactionDelta } from "./calculations";
import { contributors, funds, transactions } from "./mockData";

describe("money helpers", () => {
  it("formats LAK", () => {
    expect(formatLak(5000000)).toBe("5,000,000 ກີບ");
    expect(formatLakCompact(450000000)).toBe("450 ລ້ານກີບ");
  });
  it("maps privacy names", () => {
    expect(publicContributorName(contributors[1])).toBe("A.P.");
    expect(publicContributorName(contributors[2])).toBe("ບໍ່ປະສົງອອກນາມ");
  });
  it("calculates deltas", () => {
    expect(transactionDelta(transactions[0])).toBe(10000000);
  });
  it("summarizes funds", () => {
    const summary = summarizeFund(funds[0], transactions.filter((tx) => tx.fund_id === funds[0].id));
    expect(summary.current_amount).toBeGreaterThan(0);
    expect(summary.progress_bar_percent).toBeLessThanOrEqual(100);
  });
});
