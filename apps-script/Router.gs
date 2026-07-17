var Router = (function () {
  function cached(action, params, producer) {
    var seconds = Config.getCacheSeconds(action);
    var data = AppCache.getOrSet(action, params, seconds, producer);
    return { data: data, cacheSeconds: seconds };
  }

  var ACTIONS = {
    health: function () {
      return { data: { ok: true }, cacheSeconds: 0 };
    },
    settings: function () {
      return cached("settings", {}, function () { return FundService.getSettings(); });
    },
    funds: function (params) {
      return cached("funds", params, function () { return FundService.listFunds(params); });
    },
    fund: function (params) {
      var slug = Validation.requireSlug(params.slug);
      return cached("fund", { slug: slug }, function () { return FundService.getFundBySlug(slug); });
    },
    transactions: function (params) {
      Validation.requireFundId(params.fundId);
      return cached("transactions", params, function () { return TransactionService.listTransactions(params); });
    },
    milestones: function (params) {
      var fundId = Validation.requireFundId(params.fundId);
      return cached("milestones", { fundId: fundId }, function () { return FundService.getMilestones(fundId); });
    },
    announcements: function (params) {
      var fundId = Validation.requireFundId(params.fundId);
      return cached("announcements", { fundId: fundId }, function () { return FundService.getAnnouncements(fundId); });
    },
    summary: function () {
      return cached("summary", {}, function () { return FundService.getSummary(); });
    }
  };

  function route(params) {
    var action = Validation.requireString(params.action, "action");
    var handler = ACTIONS[action];
    if (!handler) throw Validation.appError("UNSUPPORTED_ACTION", "Unsupported action: " + action);
    return handler(params);
  }

  return { route: route };
})();
