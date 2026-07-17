var Response = (function () {
  function ok(data, cacheSeconds) {
    var body = {
      success: true,
      generatedAt: new Date().toISOString(),
      cacheSeconds: cacheSeconds || 0,
      data: data,
      requestId: Utilities.getUuid()
    };
    return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
  }

  function error(code, message) {
    var body = {
      success: false,
      error: { code: code || "INTERNAL_ERROR", message: message || "Unexpected error" },
      requestId: Utilities.getUuid()
    };
    return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
  }

  return { ok: ok, error: error };
})();
