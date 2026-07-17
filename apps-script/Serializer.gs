var Serializer = (function () {
  function publicSetting(row) {
    return { key: row.key, value: row.value, description: row.description || "", is_public: !!row.is_public };
  }

  function resolveContributorName(contributor) {
    if (!contributor) return null;
    if (contributor.privacy_mode === "anonymous") return "ບໍ່ປະສົງອອກນາມ";
    if (contributor.privacy_mode === "alias") return (contributor.public_alias || "").trim() || null;
    return contributor.display_name || null;
  }

  function contributorMap() {
    var map = {};
    SheetRepository.rows("contributors").forEach(function (row) {
      map[row.id] = row;
    });
    return map;
  }

  function publicFund(row, summary) {
    return {
      id: row.id,
      slug: row.slug,
      name: row.name,
      short_description: row.short_description,
      description: row.description || "",
      goal_amount_lak: row.goal_amount_lak,
      starting_amount_lak: row.starting_amount_lak,
      start_date: row.start_date,
      target_date: row.target_date,
      status: row.status,
      visibility: row.visibility,
      cover_image_url: row.cover_image_url || null,
      show_contributors: row.show_contributors,
      show_leaderboard: row.show_leaderboard,
      show_transactions: row.show_transactions,
      owner_display_name: row.owner_display_name || null,
      created_at: row.created_at,
      updated_at: row.updated_at,
      summary: summary
    };
  }

  function publicTransaction(row, contributors) {
    var contributor = row.contributor_id ? contributors[row.contributor_id] : null;
    var publicName = row.public_display_name || resolveContributorName(contributor) || "ບໍ່ລະບຸ";
    return {
      id: row.id,
      fund_id: row.fund_id,
      transaction_date: row.transaction_date,
      type: row.type,
      amount_lak: row.amount_lak,
      public_display_name: publicName,
      payment_method: row.payment_method || null,
      public_reference: row.public_reference || null,
      note_public: row.note_public || null,
      status: row.status,
      related_transaction_id: row.related_transaction_id || null,
      created_by: row.created_by,
      created_at: row.created_at,
      updated_at: row.updated_at
    };
  }

  function publicMilestone(row) {
    return {
      id: row.id,
      fund_id: row.fund_id,
      title: row.title,
      target_amount_lak: row.target_amount_lak || null,
      target_date: row.target_date || null,
      status: row.status,
      description: row.description || "",
      achieved_at: row.achieved_at || null,
      sort_order: row.sort_order
    };
  }

  function publicAnnouncement(row) {
    return {
      id: row.id,
      fund_id: row.fund_id,
      title: row.title,
      content: row.content,
      published: row.published,
      published_at: row.published_at || null,
      created_at: row.created_at
    };
  }

  return {
    publicSetting: publicSetting,
    publicFund: publicFund,
    publicTransaction: publicTransaction,
    publicMilestone: publicMilestone,
    publicAnnouncement: publicAnnouncement,
    contributorMap: contributorMap,
    resolveContributorName: resolveContributorName
  };
})();
