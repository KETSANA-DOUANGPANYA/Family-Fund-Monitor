var Setup = (function () {
  var SPREADSHEET_NAME = "Family Fund Monitor Database";

  var SHEET_DEFS = {
    settings: ["key", "value", "description", "is_public"],
    funds: [
      "id", "slug", "name", "short_description", "description", "goal_amount_lak", "starting_amount_lak",
      "start_date", "target_date", "status", "visibility", "cover_image_url", "show_contributors",
      "show_leaderboard", "show_transactions", "owner_display_name", "created_at", "updated_at"
    ],
    contributors: ["id", "display_name", "public_alias", "contributor_type", "privacy_mode", "active", "created_at"],
    transactions: [
      "id", "fund_id", "transaction_date", "type", "amount_lak", "contributor_id", "public_display_name",
      "payment_method", "public_reference", "note_public", "note_private", "status", "related_transaction_id",
      "receipt_url", "created_by", "created_at", "updated_at"
    ],
    milestones: ["id", "fund_id", "title", "target_amount_lak", "target_date", "status", "description", "achieved_at", "sort_order"],
    announcements: ["id", "fund_id", "title", "content", "published", "published_at", "created_at"]
  };

  var ENUM_VALIDATIONS = {
    funds: {
      status: ["draft", "active", "paused", "completed", "cancelled", "archived"],
      visibility: ["public", "unlisted", "private"]
    },
    contributors: {
      contributor_type: ["family", "friend", "company", "anonymous", "other"],
      privacy_mode: ["full_name", "alias", "anonymous"]
    },
    transactions: {
      type: ["contribution", "withdrawal", "expense", "adjustment", "refund"],
      payment_method: ["cash", "bank_transfer", "qr", "other"],
      status: ["pending", "confirmed", "rejected", "reversed"]
    },
    milestones: {
      status: ["planned", "achieved", "missed", "cancelled"]
    }
  };

  var VALIDATION_ROWS = 500;

  function writeHeaders(sheet, headers) {
    var range = sheet.getRange(1, 1, 1, headers.length);
    range.setValues([headers]);
    range.setFontWeight("bold");
    sheet.setFrozenRows(1);
  }

  function applyValidation(sheet, sheetName, headers) {
    var enums = ENUM_VALIDATIONS[sheetName];
    if (!enums) return;
    Object.keys(enums).forEach(function (column) {
      var columnIndex = headers.indexOf(column) + 1;
      if (columnIndex <= 0) return;
      var rule = SpreadsheetApp.newDataValidation()
        .requireValueInList(enums[column], true)
        .setAllowInvalid(false)
        .build();
      sheet.getRange(2, columnIndex, VALIDATION_ROWS, 1).setDataValidation(rule);
    });
  }

  function protectHeaderRow(sheet) {
    var protection = sheet.getRange(1, 1, 1, sheet.getLastColumn()).protect();
    protection.setDescription("Header row - do not edit");
    protection.setWarningOnly(true);
  }

  function buildSpreadsheet() {
    var ss = SpreadsheetApp.create(SPREADSHEET_NAME);
    ss.setSpreadsheetTimeZone("Asia/Vientiane");

    Object.keys(SHEET_DEFS).forEach(function (name) {
      var sheet = ss.insertSheet(name);
      writeHeaders(sheet, SHEET_DEFS[name]);
      applyValidation(sheet, name, SHEET_DEFS[name]);
      protectHeaderRow(sheet);
      sheet.autoResizeColumns(1, SHEET_DEFS[name].length);
    });

    var defaultSheet = ss.getSheetByName("Sheet1");
    if (defaultSheet) ss.deleteSheet(defaultSheet);

    return ss;
  }

  function appendRows(ss, sheetName, rows) {
    if (!rows.length) return;
    var headers = SHEET_DEFS[sheetName];
    rows.forEach(function (row, index) {
      if (row.length !== headers.length) {
        throw new Error(
          "Seed row " + index + " for '" + sheetName + "' has " + row.length + " values, expected " + headers.length
        );
      }
    });
    var sheet = ss.getSheetByName(sheetName);
    sheet.getRange(2, 1, rows.length, rows[0].length).setValues(rows);
  }

  function seedData(ss) {
    var now = new Date().toISOString();

    appendRows(ss, "settings", [
      ["site_name", "KSN Family Funds", "Website title", true],
      ["site_description", "ກວດສອບຄວາມໂປ່ງໃສຂອງກອງທຶນຄອບຄົວ", "Description", true],
      ["default_currency", "LAK", "Currency", true],
      ["default_locale", "lo", "Locale", true],
      ["timezone", "Asia/Vientiane", "Timezone", true],
      ["public_contact", "family@example.com", "Public contact", true],
      ["privacy_notice", "ຂໍ້ມູນສ່ວນຕົວຖືກປົກປິດຕາມການຕັ້ງຄ່າຄວາມເປັນສ່ວນຕົວ", "Privacy notice", true],
      ["data_disclaimer", "ຂໍ້ມູນນີ້ສະເພາະສຳລັບການກວດສອບເທົ່ານັ້ນ", "Disclaimer", true]
    ]);

    appendRows(ss, "funds", [
      ["FUND-CAR-001", "toyota-family-car", "ກອງທຶນລົດ Toyota ຄອບຄົວ", "ກອງທຶນສຳລັບລົດຄອບຄົວຄັນໃໝ່", "ກອງທຶນທີ່ຕິດຕາມແບບໂປ່ງໃສເພື່ອສະສົມທຶນຊື້ລົດ.", 450000000, 10000000, "2026-01-01", "2026-12-31", "active", "public", "", true, true, true, "KSN Family", now, now],
      ["FUND-EMERGENCY-001", "family-emergency-fund", "ກອງທຶນສຸກເສີນຄອບຄົວ", "ກອງທຶນສຳຮອງເຫດການສຸກເສີນ", "", 100000000, 5000000, "2026-02-01", "", "active", "public", "", true, false, true, "KSN Family", now, now],
      ["FUND-EDUCATION-001", "education-fund", "ກອງທຶນການສຶກສາ", "ກອງທຶນສຳລັບຄ່າຮຽນ", "", 50000000, 50000000, "2025-09-01", "2026-06-30", "completed", "public", "", true, true, true, "KSN Family", now, now]
    ]);

    appendRows(ss, "contributors", [
      ["CONT-001", "ທ່ານ ສົມພອນ", "", "family", "full_name", true, now],
      ["CONT-002", "ທ່ານນາງ ວິລະພອນ", "A.P.", "friend", "alias", true, now],
      ["CONT-003", "ບໍ່ລະບຸ", "", "anonymous", "anonymous", true, now],
      ["CONT-004", "Khanh Company", "", "company", "full_name", true, now],
      ["CONT-005", "ອາເມລີ", "", "family", "full_name", true, now]
    ]);

    appendRows(ss, "transactions", [
      ["TX-001", "FUND-CAR-001", "2026-01-05", "contribution", 10000000, "CONT-001", "", "bank_transfer", "REF-01", "ເລີ່ມຕົ້ນກອງທຶນ", "", "confirmed", "", "", "admin", now, now],
      ["TX-002", "FUND-CAR-001", "2026-02-11", "contribution", 5000000, "CONT-002", "", "cash", "REF-02", "ສະໜັບສະໜູນເດືອນ 2", "", "confirmed", "", "", "admin", now, now],
      ["TX-003", "FUND-CAR-001", "2026-02-18", "contribution", 15000000, "CONT-003", "", "qr", "REF-03", "ບໍ່ປະສົງອອກນາມ", "", "confirmed", "", "", "admin", now, now],
      ["TX-004", "FUND-CAR-001", "2026-03-02", "expense", 1200000, "", "", "other", "EXP-01", "ຄ່າກວດສະພາບ", "ໃບບິນຮ້ານສ້ອມແປງ", "confirmed", "", "", "admin", now, now],
      ["TX-005", "FUND-CAR-001", "2026-03-19", "contribution", 25000000, "CONT-004", "", "bank_transfer", "REF-04", "ການຮ່ວມທຶນຈາກບໍລິສັດ", "", "confirmed", "", "", "admin", now, now],
      ["TX-006", "FUND-CAR-001", "2026-04-07", "adjustment", 500000, "", "", "", "ADJ-01", "ປັບຄ່າຂົນສົ່ງ", "ອີງຕາມໃບຮັບເງິນ", "confirmed", "TX-004", "", "admin", now, now],
      ["TX-007", "FUND-CAR-001", "2026-05-02", "contribution", 8000000, "CONT-001", "", "cash", "REF-05", "ສະໜັບສະໜູນເດືອນ 5", "", "confirmed", "", "", "admin", now, now],
      ["TX-008", "FUND-CAR-001", "2026-06-11", "contribution", 12000000, "CONT-002", "", "qr", "REF-06", "ສະໜັບສະໜູນເດືອນ 6", "", "confirmed", "", "", "admin", now, now],
      ["TX-009", "FUND-CAR-001", "2026-07-01", "contribution", 6000000, "CONT-005", "", "cash", "REF-07", "ສະໜັບສະໜູນເດືອນ 7", "", "confirmed", "", "", "admin", now, now],
      ["TX-010", "FUND-CAR-001", "2026-07-05", "contribution", 4000000, "CONT-001", "", "bank_transfer", "REF-08", "", "", "pending", "", "", "admin", now, now],
      ["TX-011", "FUND-EMERGENCY-001", "2026-02-03", "contribution", 2000000, "CONT-005", "", "cash", "REF-09", "ກອງທຶນສຳຮອງ", "", "confirmed", "", "", "admin", now, now],
      ["TX-012", "FUND-EMERGENCY-001", "2026-03-15", "contribution", 3000000, "CONT-001", "", "bank_transfer", "REF-10", "ຊ່ວຍເດືອນ 3", "", "confirmed", "", "", "admin", now, now],
      ["TX-013", "FUND-EMERGENCY-001", "2026-04-20", "contribution", 1500000, "CONT-002", "", "qr", "REF-11", "", "", "confirmed", "", "", "admin", now, now],
      ["TX-014", "FUND-EMERGENCY-001", "2026-05-20", "refund", 1000000, "", "", "", "REF-12", "ຄືນເງິນ", "ຄຳຮ້ອງຂໍຄືນເງິນ", "confirmed", "", "", "admin", now, now],
      ["TX-015", "FUND-EMERGENCY-001", "2026-06-18", "contribution", 2500000, "CONT-004", "", "bank_transfer", "REF-13", "", "", "confirmed", "", "", "admin", now, now],
      ["TX-016", "FUND-EMERGENCY-001", "2026-07-02", "contribution", 1800000, "CONT-003", "", "cash", "REF-14", "ບໍ່ປະສົງອອກນາມ", "", "confirmed", "", "", "admin", now, now],
      ["TX-017", "FUND-EMERGENCY-001", "2026-07-10", "withdrawal", 1200000, "", "", "", "WD-01", "ໃຊ້ຈ່າຍສຸກເສີນ", "ໃບບິນໂຮງໝໍ", "confirmed", "", "", "admin", now, now],
      ["TX-018", "FUND-EDUCATION-001", "2025-09-10", "contribution", 10000000, "CONT-002", "", "qr", "REF-15", "ຄ່າຮຽນ", "", "confirmed", "", "", "admin", now, now],
      ["TX-019", "FUND-EDUCATION-001", "2025-11-05", "contribution", 20000000, "CONT-001", "", "bank_transfer", "REF-16", "", "", "confirmed", "", "", "admin", now, now],
      ["TX-020", "FUND-EDUCATION-001", "2026-01-15", "contribution", 20000000, "CONT-004", "", "bank_transfer", "REF-17", "ທຶນສະໜັບສະໜູນປິດໂຄງການ", "", "confirmed", "", "", "admin", now, now]
    ]);

    appendRows(ss, "milestones", [
      ["MS-001", "FUND-CAR-001", "10% ສຳເລັດ", 45000000, "2026-03-31", "achieved", "", now, 1],
      ["MS-002", "FUND-CAR-001", "ຊຳລະເງິນມັດຈຳ", 100000000, "2026-08-31", "planned", "", "", 2],
      ["MS-003", "FUND-EMERGENCY-001", "ກອງທຶນສຳຮອງ 50%", 50000000, "2026-09-30", "planned", "", "", 1],
      ["MS-004", "FUND-EDUCATION-001", "ປິດກອງທຶນ", 50000000, "2026-06-30", "achieved", "", now, 1]
    ]);

    appendRows(ss, "announcements", [
      ["AN-001", "FUND-CAR-001", "ເປີດຮັບທຶນຮອບໃໝ່", "ຂໍຂອບໃຈທຸກຄົນທີ່ຮ່ວມສະໜັບສະໜູນ", true, now, now],
      ["AN-002", "FUND-EMERGENCY-001", "ອັບເດດການຮັບທຶນ", "ກອງທຶນສຸກເສີນຍັງເປີດຮັບຢູ່", true, now, now],
      ["AN-003", "FUND-EDUCATION-001", "ປິດໂຄງການ", "ບັນລຸເປົ້າໝາຍແລ້ວ ຂອບໃຈທຸກທ່ານ", true, now, now]
    ]);
  }

  function run() {
    var existingId = PropertiesService.getScriptProperties().getProperty("SPREADSHEET_ID");
    if (existingId) {
      throw new Error(
        "SPREADSHEET_ID is already set (" + existingId + "). " +
        "Delete it from Project Settings > Script Properties first if you want to run setup again."
      );
    }
    var ss = buildSpreadsheet();
    seedData(ss);
    PropertiesService.getScriptProperties().setProperty("SPREADSHEET_ID", ss.getId());
    Logger.log("Spreadsheet created: " + ss.getUrl());
    Logger.log("SPREADSHEET_ID script property set to: " + ss.getId());
    return ss.getUrl();
  }

  return { run: run };
})();

function setupFamilyFundMonitor() {
  return Setup.run();
}
