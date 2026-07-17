var TransactionService = (function () {
  var TRANSACTION_TYPES = ["contribution", "withdrawal", "expense", "adjustment", "refund"];
  var PAYMENT_METHODS = ["cash", "bank_transfer", "qr", "other"];

  function createTransaction(body, adminEmail) {
    body = body || {};
    var fundId = Validation.requireFundId(body.fund_id);
    var fund = FundService.findAccessibleFundById(fundId);
    if (fund.status === "archived") {
      throw Validation.appError("FUND_ARCHIVED", "This fund is archived and cannot receive new records.");
    }

    var type = Validation.requireEnum(body.type, TRANSACTION_TYPES, "type");
    var transactionDate = Validation.requireDateStrict(body.transaction_date, "transaction_date");
    var amount = Validation.requireAmount(body.amount_lak, "amount_lak");
    var paymentMethod = body.payment_method ? Validation.requireEnum(body.payment_method, PAYMENT_METHODS, "payment_method") : "";

    var now = new Date().toISOString();
    var row = {
      id: "TX-" + Utilities.getUuid().slice(0, 8).toUpperCase(),
      fund_id: fundId,
      transaction_date: transactionDate,
      type: type,
      amount_lak: amount,
      contributor_id: body.contributor_id ? String(body.contributor_id) : "",
      public_display_name: "",
      payment_method: paymentMethod,
      public_reference: body.public_reference ? String(body.public_reference) : "",
      note_public: body.note_public ? String(body.note_public) : "",
      note_private: body.note_private ? String(body.note_private) : "",
      status: "confirmed",
      related_transaction_id: body.related_transaction_id ? String(body.related_transaction_id) : "",
      receipt_url: "",
      created_by: adminEmail,
      created_at: now,
      updated_at: now
    };

    SheetRepository.appendRow("transactions", row);
    Config.bumpDataVersion();

    return Serializer.publicTransaction(row, Serializer.contributorMap());
  }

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

  return { listTransactions: listTransactions, createTransaction: createTransaction };
})();
