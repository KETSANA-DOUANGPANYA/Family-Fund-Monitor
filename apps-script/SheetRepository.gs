var SheetRepository = (function () {
  var DATE_ONLY_FIELDS = { start_date: true, target_date: true, transaction_date: true };
  var DATETIME_FIELDS = { created_at: true, updated_at: true, achieved_at: true, published_at: true };
  var BOOLEAN_FIELDS = { is_public: true, show_contributors: true, show_leaderboard: true, show_transactions: true, active: true, published: true };
  var INTEGER_FIELDS = { goal_amount_lak: true, starting_amount_lak: true, amount_lak: true, target_amount_lak: true, sort_order: true };

  function sheet(name) {
    var target = SpreadsheetApp.openById(Config.getSpreadsheetId()).getSheetByName(name);
    if (!target) throw Validation.appError("SHEET_NOT_FOUND", "Sheet not found: " + name);
    return target;
  }

  function toBoolean(value) {
    if (typeof value === "boolean") return value;
    return String(value).trim().toUpperCase() === "TRUE";
  }

  function toInteger(value) {
    var num = Number(value);
    return isFinite(num) ? Math.trunc(num) : 0;
  }

  function formatDateValue(value, header) {
    if (!(value instanceof Date)) return value === "" ? null : value;
    if (DATE_ONLY_FIELDS[header]) return Utilities.formatDate(value, Config.getTimezone(), "yyyy-MM-dd");
    return value.toISOString();
  }

  function normalizeCell(header, value) {
    if (BOOLEAN_FIELDS[header]) return toBoolean(value);
    if (INTEGER_FIELDS[header]) return toInteger(value);
    if (DATE_ONLY_FIELDS[header] || DATETIME_FIELDS[header]) return formatDateValue(value, header);
    if (value === "") return null;
    return value;
  }

  function rows(name) {
    var range = sheet(name).getDataRange().getValues();
    var headers = range.shift().map(function (header) { return String(header).trim(); });
    return range
      .filter(function (row) { return row.join("") !== ""; })
      .map(function (row) {
        var out = {};
        headers.forEach(function (header, index) {
          out[header] = normalizeCell(header, row[index]);
        });
        return out;
      });
  }

  function headerRow(name) {
    var target = sheet(name);
    return target.getRange(1, 1, 1, target.getLastColumn()).getValues()[0]
      .map(function (header) { return String(header).trim(); });
  }

  function appendRow(name, rowObject) {
    var headers = headerRow(name);
    var row = headers.map(function (header) {
      var value = rowObject[header];
      return value === undefined || value === null ? "" : value;
    });

    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      sheet(name).appendRow(row);
    } finally {
      lock.releaseLock();
    }
  }

  return { rows: rows, headerRow: headerRow, appendRow: appendRow };
})();
