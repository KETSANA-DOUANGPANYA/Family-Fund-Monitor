function doGet(e) {
  var params = (e && e.parameter) || {};
  try {
    var result = Router.route(params);
    return Response.ok(result.data, result.cacheSeconds);
  } catch (error) {
    console.error(error);
    return Response.error(error && error.code, error && error.message);
  }
}
