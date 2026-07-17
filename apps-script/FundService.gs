var FundService = (function () {
  function isPubliclyVisible(fund) {
    return fund.visibility !== "private" && fund.status !== "draft";
  }

  function isListable(fund) {
    return isPubliclyVisible(fund) && fund.visibility !== "unlisted";
  }

  function allFunds() {
    return SheetRepository.rows("funds");
  }

  function getSettings() {
    return SheetRepository.rows("settings")
      .filter(function (row) { return row.is_public; })
      .map(Serializer.publicSetting);
  }

  function confirmedTransactionsFor(fundId) {
    return SheetRepository.rows("transactions").filter(function (row) {
      return row.fund_id === fundId && row.status === "confirmed";
    });
  }

  function transactionDelta(tx) {
    switch (tx.type) {
      case "contribution":
      case "adjustment":
        return tx.amount_lak;
      case "withdrawal":
      case "expense":
      case "refund":
        return -tx.amount_lak;
      default:
        return 0;
    }
  }

  function computeSummary(fund, transactions) {
    var contributions = transactions.filter(function (tx) { return tx.type === "contribution"; });
    var contributionAmounts = contributions.map(function (tx) { return tx.amount_lak; });
    var currentAmount = fund.starting_amount_lak + transactions.reduce(function (sum, tx) {
      return sum + transactionDelta(tx);
    }, 0);
    var progressPercent = fund.goal_amount_lak > 0 ? (currentAmount / fund.goal_amount_lak) * 100 : 0;
    var remainingAmount = Math.max(fund.goal_amount_lak - currentAmount, 0);
    var contributorKeys = {};
    contributions.forEach(function (tx) {
      contributorKeys[tx.contributor_id || tx.public_display_name || tx.id] = true;
    });
    var lastContribution = contributions.reduce(function (latest, tx) {
      return !latest || tx.transaction_date > latest ? tx.transaction_date : latest;
    }, null);
    var totalContributions = contributionAmounts.reduce(function (sum, amount) { return sum + amount; }, 0);
    return {
      confirmed_contributions: totalContributions,
      confirmed_outflows: transactions
        .filter(function (tx) { return tx.type !== "contribution"; })
        .reduce(function (sum, tx) { return sum + tx.amount_lak; }, 0),
      current_amount: currentAmount,
      remaining_amount: remainingAmount,
      progress_percent: progressPercent,
      progress_bar_percent: Math.min(progressPercent, 100),
      contributor_count: Object.keys(contributorKeys).length,
      confirmed_transaction_count: transactions.length,
      average_contribution: contributionAmounts.length ? totalContributions / contributionAmounts.length : 0,
      largest_contribution: contributionAmounts.length ? Math.max.apply(null, contributionAmounts) : 0,
      last_contribution_at: lastContribution,
      days_remaining: fund.target_date ? Math.ceil((new Date(fund.target_date).getTime() - Date.now()) / 86400000) : null,
      monthly_total: totalContributions
    };
  }

  function withSummary(fund) {
    var transactions = confirmedTransactionsFor(fund.id);
    return Serializer.publicFund(fund, computeSummary(fund, transactions));
  }

  function listFunds(params) {
    params = params || {};
    var status = params.status;
    var search = params.search ? String(params.search).trim().toLowerCase() : "";
    var pagination = Validation.parsePagination(params);
    var results = allFunds()
      .filter(isListable)
      .filter(function (fund) { return !status || fund.status === status; })
      .filter(function (fund) {
        if (!search) return true;
        var haystack = (fund.name + " " + fund.short_description).toLowerCase();
        return haystack.indexOf(search) !== -1;
      })
      .map(withSummary);
    return results.slice(pagination.offset, pagination.offset + pagination.limit);
  }

  function getFundBySlug(slug) {
    var fund = allFunds().filter(isPubliclyVisible).filter(function (row) { return row.slug === slug; })[0];
    return fund ? withSummary(fund) : null;
  }

  function findAccessibleFundById(fundId) {
    var fund = allFunds().filter(isPubliclyVisible).filter(function (row) { return row.id === fundId; })[0];
    if (!fund) throw Validation.appError("FUND_NOT_FOUND", "Fund was not found.");
    return fund;
  }

  function getMilestones(fundId) {
    findAccessibleFundById(fundId);
    return SheetRepository.rows("milestones")
      .filter(function (row) { return row.fund_id === fundId; })
      .sort(function (a, b) { return a.sort_order - b.sort_order; })
      .map(Serializer.publicMilestone);
  }

  function getAnnouncements(fundId) {
    findAccessibleFundById(fundId);
    return SheetRepository.rows("announcements")
      .filter(function (row) { return row.fund_id === fundId && row.published; })
      .map(Serializer.publicAnnouncement);
  }

  function getSummary() {
    var funds = allFunds().filter(isPubliclyVisible).map(withSummary);
    var activeFundCount = funds.filter(function (fund) { return fund.status === "active"; }).length;
    var completedFundCount = funds.filter(function (fund) { return fund.status === "completed"; }).length;
    var totalGoalAmountLak = funds.reduce(function (sum, fund) { return sum + fund.goal_amount_lak; }, 0);
    var totalCollectedAmountLak = funds.reduce(function (sum, fund) { return sum + fund.summary.current_amount; }, 0);
    var contributorCount = SheetRepository.rows("contributors").filter(function (row) { return row.active; }).length;
    return {
      activeFundCount: activeFundCount,
      completedFundCount: completedFundCount,
      totalGoalAmountLak: totalGoalAmountLak,
      totalCollectedAmountLak: totalCollectedAmountLak,
      contributorCount: contributorCount,
      lastSyncAt: new Date().toISOString()
    };
  }

  return {
    getSettings: getSettings,
    listFunds: listFunds,
    getFundBySlug: getFundBySlug,
    findAccessibleFundById: findAccessibleFundById,
    getMilestones: getMilestones,
    getAnnouncements: getAnnouncements,
    getSummary: getSummary,
    computeSummary: computeSummary,
    transactionDelta: transactionDelta
  };
})();
