var AuthService = (function () {
  function toHex(bytes) {
    return bytes
      .map(function (signedByte) {
        var unsignedByte = (signedByte + 256) % 256;
        return ("0" + unsignedByte.toString(16)).slice(-2);
      })
      .join("");
  }

  function hashPassword(password) {
    var digest = Utilities.computeDigest(
      Utilities.DigestAlgorithm.SHA_256,
      password + Config.getPasswordPepper(),
      Utilities.Charset.UTF_8
    );
    return toHex(digest);
  }

  function verifyAdmin(username, password) {
    Validation.requireString(username, "username");
    Validation.requireString(password, "password");

    var validUsername = Config.getAdminUsername();
    var validHash = Config.getAdminPasswordHash();
    var actualHash = hashPassword(password);

    if (username !== validUsername || actualHash !== validHash) {
      throw Validation.appError("UNAUTHORIZED", "Username or password is incorrect.");
    }

    return username;
  }

  return { verifyAdmin: verifyAdmin, hashPassword: hashPassword };
})();

/**
 * One-time setup helper. Edit CHOSEN_PASSWORD below, run this function once from the
 * Apps Script editor (select it in the Run dropdown), check View > Logs for the hash,
 * paste that hash into the ADMIN_PASSWORD_HASH script property, then change
 * CHOSEN_PASSWORD back to "" so the real password isn't left sitting in the file.
 */
function generateAdminPasswordHash() {
  var CHOSEN_PASSWORD = "";
  if (!CHOSEN_PASSWORD) {
    Logger.log("Set CHOSEN_PASSWORD in this function to your desired password first.");
    return;
  }
  Logger.log(AuthService.hashPassword(CHOSEN_PASSWORD));
}
