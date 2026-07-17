var Config = (function () {
  var CACHE_SECONDS = {
    settings: 300,
    funds: 120,
    fund: 90,
    transactions: 60,
    milestones: 300,
    announcements: 300,
    summary: 120
  };

  function getSpreadsheetId() {
    var id = PropertiesService.getScriptProperties().getProperty("SPREADSHEET_ID");
    if (!id) throw new Error("Missing SPREADSHEET_ID script property.");
    return id;
  }

  function getTimezone() {
    return "Asia/Vientiane";
  }

  function getCacheSeconds(action) {
    return CACHE_SECONDS[action] || 60;
  }

  return { getSpreadsheetId: getSpreadsheetId, getTimezone: getTimezone, getCacheSeconds: getCacheSeconds };
})();
