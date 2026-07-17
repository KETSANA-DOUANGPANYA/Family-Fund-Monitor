import type { Fund, Transaction } from "../types/api";

const fundStatusLabel: Record<Fund["status"], string> = {
  draft: "ຮ່າງ",
  active: "ກຳລັງດຳເນີນ",
  paused: "ຢຸດຊົ່ວຄາວ",
  completed: "ສຳເລັດແລ້ວ",
  cancelled: "ຍົກເລີກ",
  archived: "ເກັບຖາວອນ"
};

export function FundStatusBadge({ status }: { status: Fund["status"] }) {
  return <span className={`badge status-${status}`}>{fundStatusLabel[status]}</span>;
}

const txTypeLabel: Record<Transaction["type"], string> = {
  contribution: "ເງິນປະກອບ",
  withdrawal: "ຖອນເງິນ",
  expense: "ລາຍຈ່າຍ",
  adjustment: "ປັບປຸງ",
  refund: "ຄືນເງິນ"
};

export function TxTypeBadge({ type }: { type: Transaction["type"] }) {
  return <span className={`badge type-${type}`}>{txTypeLabel[type]}</span>;
}

export function txTypeLabelOf(type: Transaction["type"]): string {
  return txTypeLabel[type];
}
