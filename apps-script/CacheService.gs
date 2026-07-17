var AppCache = (function () {
  var MAX_CACHE_BYTES = 100000;

  function buildKey(action, params) {
    return action + ":" + JSON.stringify(params || {});
  }

  function get(key) {
    var raw = CacheService.getScriptCache().get(key);
    if (raw === null) return { hit: false };
    try {
      return { hit: true, value: JSON.parse(raw) };
    } catch (error) {
      return { hit: false };
    }
  }

  function set(key, value, seconds) {
    var raw = JSON.stringify(value);
    if (raw.length > MAX_CACHE_BYTES) return;
    CacheService.getScriptCache().put(key, raw, seconds);
  }

  function getOrSet(action, params, seconds, producer) {
    var key = buildKey(action, params);
    var cached = get(key);
    if (cached.hit) return cached.value;
    var value = producer();
    set(key, value, seconds);
    return value;
  }

  return { buildKey: buildKey, get: get, set: set, getOrSet: getOrSet };
})();
