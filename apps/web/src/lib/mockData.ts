import type { Announcement, Contributor, Fund, Milestone, Setting, Transaction } from "../types/api";
import { summarizeFund } from "./calculations";
import { publicContributorName } from "./privacy";

const now = "2026-07-17T08:00:00.000Z";

export const settings: Setting[] = [
  { key: "site_name", value: "KSN Family Funds", description: "Website title", is_public: true },
  { key: "site_description", value: "ກວດສອບຄວາມໂປ່ງໃສຂອງກອງທຶນຄອບຄົວ", description: "Description", is_public: true },
  { key: "default_currency", value: "LAK", description: "Currency", is_public: true }
];

export const contributors: Contributor[] = [
  { id: "CONT-001", display_name: "ທ່ານ ສົມພອນ", public_alias: null, contributor_type: "family", privacy_mode: "full_name", active: true, created_at: now },
  { id: "CONT-002", display_name: "ທ່ານນາງ ວິລະພອນ", public_alias: "A.P.", contributor_type: "friend", privacy_mode: "alias", active: true, created_at: now },
  { id: "CONT-003", display_name: "ບໍ່ລະບຸ", public_alias: null, contributor_type: "anonymous", privacy_mode: "anonymous", active: true, created_at: now },
  { id: "CONT-004", display_name: "Khanh Company", public_alias: null, contributor_type: "company", privacy_mode: "full_name", active: true, created_at: now },
  { id: "CONT-005", display_name: "ອາເມລີ", public_alias: null, contributor_type: "family", privacy_mode: "full_name", active: true, created_at: now }
];

export const funds: Fund[] = [
  {
    id: "FUND-CAR-001",
    slug: "toyota-family-car",
    name: "ກອງທຶນລົດ Toyota ຄອບຄົວ",
    short_description: "ກອງທຶນສຳລັບລົດຄອບຄົວຄັນໃໝ່",
    description: "ກອງທຶນທີ່ຕິດຕາມແບບໂປ່ງໃສເພື່ອສະສົມທຶນຊື້ລົດ.",
    goal_amount_lak: 450000000,
    starting_amount_lak: 10000000,
    start_date: "2026-01-01",
    target_date: "2026-12-31",
    status: "active",
    visibility: "public",
    cover_image_url: null,
    show_contributors: true,
    show_leaderboard: true,
    show_transactions: true,
    owner_display_name: "KSN Family",
    created_at: now,
    updated_at: now
  },
  { id: "FUND-EMERGENCY-001", slug: "family-emergency-fund", name: "ກອງທຶນສຸກເສີນຄອບຄົວ", short_description: "ກອງທຶນສຳຮອງເຫດການສຸກເສີນ", description: "", goal_amount_lak: 100000000, starting_amount_lak: 5000000, start_date: "2026-02-01", target_date: null, status: "active", visibility: "public", cover_image_url: null, show_contributors: true, show_leaderboard: false, show_transactions: true, owner_display_name: "KSN Family", created_at: now, updated_at: now },
  { id: "FUND-EDUCATION-001", slug: "education-fund", name: "ກອງທຶນການສຶກສາ", short_description: "ກອງທຶນສຳລັບຄ່າຮຽນ", description: "", goal_amount_lak: 50000000, starting_amount_lak: 50000000, start_date: "2025-09-01", target_date: "2026-06-30", status: "completed", visibility: "public", cover_image_url: null, show_contributors: true, show_leaderboard: true, show_transactions: true, owner_display_name: "KSN Family", created_at: now, updated_at: now }
];

export const transactions: Transaction[] = [
  { id: "TX-001", fund_id: "FUND-CAR-001", transaction_date: "2026-01-05", type: "contribution", amount_lak: 10000000, contributor_id: "CONT-001", public_display_name: publicContributorName(contributors[0]), payment_method: "bank_transfer", public_reference: "REF-01", note_public: "ເລີ່ມຕົ້ນກອງທຶນ", status: "confirmed", related_transaction_id: null, created_by: "admin", created_at: now, updated_at: now },
  { id: "TX-002", fund_id: "FUND-CAR-001", transaction_date: "2026-02-11", type: "contribution", amount_lak: 5000000, contributor_id: "CONT-002", public_display_name: publicContributorName(contributors[1]), payment_method: "cash", public_reference: "REF-02", note_public: "ສະໜັບສະໜູນເດືອນ 2", status: "confirmed", related_transaction_id: null, created_by: "admin", created_at: now, updated_at: now },
  { id: "TX-003", fund_id: "FUND-CAR-001", transaction_date: "2026-02-18", type: "contribution", amount_lak: 15000000, contributor_id: "CONT-003", public_display_name: publicContributorName(contributors[2]), payment_method: "qr", public_reference: "REF-03", note_public: "ບໍ່ປະສົງອອກນາມ", status: "confirmed", related_transaction_id: null, created_by: "admin", created_at: now, updated_at: now },
  { id: "TX-004", fund_id: "FUND-CAR-001", transaction_date: "2026-03-02", type: "expense", amount_lak: 1200000, contributor_id: null, public_display_name: null, payment_method: "other", public_reference: "EXP-01", note_public: "ຄ່າກວດສະພາບ", status: "confirmed", related_transaction_id: null, created_by: "admin", created_at: now, updated_at: now },
  { id: "TX-005", fund_id: "FUND-CAR-001", transaction_date: "2026-03-19", type: "contribution", amount_lak: 25000000, contributor_id: "CONT-004", public_display_name: publicContributorName(contributors[3]), payment_method: "bank_transfer", public_reference: "REF-04", note_public: "ການຮ່ວມທຶນຈາກບໍລິສັດ", status: "confirmed", related_transaction_id: null, created_by: "admin", created_at: now, updated_at: now },
  { id: "TX-006", fund_id: "FUND-CAR-001", transaction_date: "2026-04-07", type: "adjustment", amount_lak: 500000, contributor_id: null, public_display_name: null, payment_method: null, public_reference: "ADJ-01", note_public: "ປັບຄ່າຂົນສົ່ງ", status: "confirmed", related_transaction_id: "TX-004", created_by: "admin", created_at: now, updated_at: now },
  { id: "TX-007", fund_id: "FUND-EMERGENCY-001", transaction_date: "2026-02-03", type: "contribution", amount_lak: 2000000, contributor_id: "CONT-005", public_display_name: publicContributorName(contributors[4]), payment_method: "cash", public_reference: "REF-05", note_public: "ກອງທຶນສຳຮອງ", status: "confirmed", related_transaction_id: null, created_by: "admin", created_at: now, updated_at: now },
  { id: "TX-008", fund_id: "FUND-EMERGENCY-001", transaction_date: "2026-03-15", type: "contribution", amount_lak: 3000000, contributor_id: "CONT-001", public_display_name: publicContributorName(contributors[0]), payment_method: "bank_transfer", public_reference: "REF-06", note_public: "ຊ່ວຍເດືອນ 3", status: "confirmed", related_transaction_id: null, created_by: "admin", created_at: now, updated_at: now },
  { id: "TX-009", fund_id: "FUND-EMERGENCY-001", transaction_date: "2026-05-20", type: "refund", amount_lak: 1000000, contributor_id: null, public_display_name: null, payment_method: null, public_reference: "REF-07", note_public: "ຄືນເງິນ", status: "confirmed", related_transaction_id: null, created_by: "admin", created_at: now, updated_at: now },
  { id: "TX-010", fund_id: "FUND-EDUCATION-001", transaction_date: "2025-09-10", type: "contribution", amount_lak: 10000000, contributor_id: "CONT-002", public_display_name: publicContributorName(contributors[1]), payment_method: "qr", public_reference: "REF-08", note_public: "ຄ່າຮຽນ", status: "confirmed", related_transaction_id: null, created_by: "admin", created_at: now, updated_at: now }
];

for (let i = 11; i <= 20; i += 1) {
  transactions.push({
    id: `TX-${String(i).padStart(3, "0")}`,
    fund_id: i % 2 === 0 ? "FUND-CAR-001" : "FUND-EMERGENCY-001",
    transaction_date: i % 3 === 0 ? "2026-06-11" : "2026-07-01",
    type: "contribution",
    amount_lak: 1000000 * (i - 8),
    contributor_id: "CONT-001",
    public_display_name: publicContributorName(contributors[0]),
    payment_method: "cash",
    public_reference: `REF-${i}`,
    note_public: `ລາຍການ ${i}`,
    status: "confirmed",
    related_transaction_id: null,
    created_by: "admin",
    created_at: now,
    updated_at: now
  });
}

export const milestones: Milestone[] = [
  { id: "MS-001", fund_id: "FUND-CAR-001", title: "10% ສຳເລັດ", target_amount_lak: 45000000, target_date: "2026-03-31", status: "achieved", description: "", achieved_at: now, sort_order: 1 },
  { id: "MS-002", fund_id: "FUND-CAR-001", title: "ຊຳລະເງິນມັດຈຳ", target_amount_lak: 100000000, target_date: "2026-08-31", status: "planned", description: "", achieved_at: null, sort_order: 2 },
  { id: "MS-003", fund_id: "FUND-EMERGENCY-001", title: "ກອງທຶນສຳຮອງ 50%", target_amount_lak: 50000000, target_date: "2026-09-30", status: "planned", description: "", achieved_at: null, sort_order: 1 },
  { id: "MS-004", fund_id: "FUND-EDUCATION-001", title: "ປິດກອງທຶນ", target_amount_lak: 50000000, target_date: "2026-06-30", status: "achieved", description: "", achieved_at: now, sort_order: 1 }
];

export const announcements: Announcement[] = [
  { id: "AN-001", fund_id: "FUND-CAR-001", title: "ເປີດຮັບທຶນຮອບໃໝ່", content: "ຂໍຂອບໃຈທຸກຄົນ", published: true, published_at: now, created_at: now },
  { id: "AN-002", fund_id: "FUND-EMERGENCY-001", title: "ອັບເດດການຮັບທຶນ", content: "ກອງທຶນສຸກເສີນຍັງຮັບໄດ້", published: true, published_at: now, created_at: now },
  { id: "AN-003", fund_id: "FUND-EDUCATION-001", title: "ປິດໂຄງການ", content: "ບັນລຸເປົ້າໝາຍແລ້ວ", published: true, published_at: now, created_at: now }
];

export const seededFunds = funds.map((fund) => ({ ...fund, summary: summarizeFund(fund, transactions.filter((tx) => tx.fund_id === fund.id)) }));
