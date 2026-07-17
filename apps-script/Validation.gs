var Validation = (function () {
  function appError(code, message) {
    var error = new Error(message);
    error.code = code;
    return error;
  }

  function requireString(value, name) {
    if (!value || typeof value !== "string") throw appError("BAD_REQUEST", "Missing or invalid " + name);
    return value;
  }

  function requireSlug(value) {
    requireString(value, "slug");
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) throw appError("BAD_REQUEST", "Invalid slug");
    return value;
  }

  function requireFundId(value) {
    return requireString(value, "fundId");
  }

  function optionalDate(value, name) {
    if (value === undefined || value === null || value === "") return null;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw appError("BAD_REQUEST", "Invalid " + name + ", expected YYYY-MM-DD");
    return value;
  }

  function parsePagination(params) {
    var limit = Number(params.limit);
    var offset = Number(params.offset);
    if (!isFinite(limit) || limit <= 0) limit = 20;
    limit = Math.min(limit, 100);
    if (!isFinite(offset) || offset < 0) offset = 0;
    return { limit: limit, offset: offset };
  }

  function requireEnum(value, allowed, name) {
    requireString(value, name);
    if (allowed.indexOf(value) === -1) {
      throw appError("BAD_REQUEST", name + " must be one of: " + allowed.join(", "));
    }
    return value;
  }

  function requireAmount(value, name) {
    var num = Number(value);
    if (!isFinite(num) || num <= 0 || Math.trunc(num) !== num) {
      throw appError("BAD_REQUEST", name + " must be a positive integer");
    }
    return num;
  }

  function requireDateStrict(value, name) {
    requireString(value, name);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw appError("BAD_REQUEST", "Invalid " + name + ", expected YYYY-MM-DD");
    return value;
  }

  return {
    appError: appError,
    requireString: requireString,
    requireSlug: requireSlug,
    requireFundId: requireFundId,
    optionalDate: optionalDate,
    parsePagination: parsePagination,
    requireEnum: requireEnum,
    requireAmount: requireAmount,
    requireDateStrict: requireDateStrict
  };
})();
