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

function doPost(e) {
  var params = (e && e.parameter) || {};
  var body;
  try {
    // Sent as text/plain (not application/json) on purpose — a JSON content-type
    // triggers a CORS preflight that Apps Script Web Apps cannot answer.
    body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
  } catch (parseError) {
    return Response.error("BAD_REQUEST", "Invalid JSON body");
  }
  try {
    var result = Router.routePost(params, body);
    return Response.ok(result.data, 0);
  } catch (error) {
    console.error(error);
    return Response.error(error && error.code, error && error.message);
  }
}
