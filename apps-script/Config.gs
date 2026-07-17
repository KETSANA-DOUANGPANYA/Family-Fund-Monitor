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

  function getAdminUsername() {
    var value = PropertiesService.getScriptProperties().getProperty("ADMIN_USERNAME");
    if (!value) throw new Error("Missing ADMIN_USERNAME script property.");
    return value;
  }

  function getAdminPasswordHash() {
    var value = PropertiesService.getScriptProperties().getProperty("ADMIN_PASSWORD_HASH");
    if (!value) throw new Error("Missing ADMIN_PASSWORD_HASH script property.");
    return value;
  }

  function getPasswordPepper() {
    var value = PropertiesService.getScriptProperties().getProperty("PASSWORD_PEPPER");
    if (!value) throw new Error("Missing PASSWORD_PEPPER script property.");
    return value;
  }

  function getDataVersion() {
    return PropertiesService.getScriptProperties().getProperty("DATA_VERSION") || "1";
  }

  function bumpDataVersion() {
    var next = String(Number(getDataVersion()) + 1);
    PropertiesService.getScriptProperties().setProperty("DATA_VERSION", next);
    return next;
  }

  return {
    getSpreadsheetId: getSpreadsheetId,
    getTimezone: getTimezone,
    getCacheSeconds: getCacheSeconds,
    getAdminUsername: getAdminUsername,
    getAdminPasswordHash: getAdminPasswordHash,
    getPasswordPepper: getPasswordPepper,
    getDataVersion: getDataVersion,
    bumpDataVersion: bumpDataVersion
  };
})();
