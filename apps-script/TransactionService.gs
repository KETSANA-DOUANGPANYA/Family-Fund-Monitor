var TransactionService = (function () {
  function listTransactions(params) {
    params = params || {};
    var fundId = Validation.requireFundId(params.fundId);
    FundService.findAccessibleFundById(fundId);

    var fromDate = Validation.optionalDate(params.from, "from");
    var toDate = Validation.optionalDate(params.to, "to");
    var type = params.type;
    var search = params.search ? String(params.search).trim().toLowerCase() : "";
    var pagination = Validation.parsePagination(params);
    var contributors = Serializer.contributorMap();

    var results = SheetRepository.rows("transactions")
      .filter(function (row) { return row.fund_id === fundId && row.status === "confirmed"; })
      .filter(function (row) { return !type || row.type === type; })
      .filter(function (row) { return !fromDate || row.transaction_date >= fromDate; })
      .filter(function (row) { return !toDate || row.transaction_date <= toDate; })
      .sort(function (a, b) { return a.transaction_date < b.transaction_date ? 1 : -1; })
      .map(function (row) { return Serializer.publicTransaction(row, contributors); })
      .filter(function (tx) {
        if (!search) return true;
        var haystack = ((tx.public_display_name || "") + " " + (tx.note_public || "") + " " + (tx.public_reference || "")).toLowerCase();
        return haystack.indexOf(search) !== -1;
      });

    return results.slice(pagination.offset, pagination.offset + pagination.limit);
  }

  return { listTransactions: listTransactions };
})();
