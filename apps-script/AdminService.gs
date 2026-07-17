var AdminService = (function () {
  function listContributors() {
    return SheetRepository.rows("contributors")
      .filter(function (row) { return row.active; })
      .map(function (row) {
        return {
          id: row.id,
          display_name: row.display_name,
          public_alias: row.public_alias,
          privacy_mode: row.privacy_mode
        };
      });
  }

  return { listContributors: listContributors };
})();
