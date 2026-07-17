import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ChevronLeft, ChevronRight, Download, Search } from "lucide-react";
import { useFund } from "../hooks/useFundMonitor";
import { formatLak, formatLaoDate } from "../lib/format";
import { TxTypeBadge } from "../components/StatusBadge";
import { EmptyState, ErrorState } from "../components/States";
import { LineSkeletons } from "../components/Skeletons";
import { toCsv, downloadCsv } from "../lib/csv";
import type { Transaction } from "../types/api";

const typeOptions: { key: Transaction["type"] | "all"; label: string }[] = [
  { key: "all", label: "ທຸກປະເພດ" },
  { key: "contribution", label: "ເງິນປະກອບ" },
  { key: "withdrawal", label: "ຖອນເງິນ" },
  { key: "expense", label: "ລາຍຈ່າຍ" },
  { key: "adjustment", label: "ປັບປຸງ" },
  { key: "refund", label: "ຄືນເງິນ" }
];

const PAGE_SIZE = 10;

export function FundTransactionsPage() {
  const { slug = "" } = useParams();
  const query = useFund(slug);
  const fund = query.data;

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<Transaction["type"] | "all">("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const all = fund?.transactions ?? [];
    const term = search.trim().toLowerCase();
    return all
      .filter((tx) => typeFilter === "all" || tx.type === typeFilter)
      .filter((tx) => !fromDate || tx.transaction_date >= fromDate)
      .filter((tx) => !toDate || tx.transaction_date <= toDate)
      .filter((tx) => {
        if (!term) return true;
        return (
          (tx.public_display_name ?? "").toLowerCase().includes(term) ||
          (tx.note_public ?? "").toLowerCase().includes(term) ||
          (tx.public_reference ?? "").toLowerCase().includes(term)
        );
      })
      .sort((a, b) => b.transaction_date.localeCompare(a.transaction_date));
  }, [fund?.transactions, search, typeFilter, fromDate, toDate]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function updateFilter(setter: (value: string) => void) {
    return (value: string) => {
      setter(value);
      setPage(1);
    };
  }

  function handleExport() {
    const csv = toCsv(
      ["ວັນທີ", "ຜູ້ຮ່ວມສະໜັບສະໜູນ", "ປະເພດ", "ຈຳນວນເງິນ (ກີບ)", "ວິທີຊຳລະ", "ອ້າງອິງ", "ໝາຍເຫດ"],
      filtered.map((tx) => [tx.transaction_date, tx.public_display_name ?? "ບໍ່ລະບຸ", tx.type, tx.amount_lak, tx.payment_method ?? "", tx.public_reference ?? "", tx.note_public ?? ""])
    );
    downloadCsv(`${slug}-transactions-filtered.csv`, csv);
  }

  return (
    <div className="page">
      <Link to={`/funds/${slug}`} className="back-link">
        <ArrowLeft size={16} /> ກັບໄປໜ້າກອງທຶນ
      </Link>
      <h1>ທຸລະກຳ{fund ? ` — ${fund.name}` : ""}</h1>

      {query.isLoading ? (
        <div className="panel">
          <LineSkeletons count={6} />
        </div>
      ) : query.isError ? (
        <ErrorState description="ບໍ່ສາມາດໂຫລດລາຍການທຸລະກຳໄດ້" onRetry={() => query.refetch()} />
      ) : !fund ? (
        <EmptyState title="ບໍ່ພົບກອງທຶນ" />
      ) : (
        <>
          <section className="panel toolbar">
            <div className="search-box">
              <Search size={16} />
              <input
                className="input"
                placeholder="ຄົ້ນຫາຊື່, ໝາຍເຫດ, ອ້າງອິງ..."
                value={search}
                onChange={(e) => updateFilter(setSearch)(e.target.value)}
              />
            </div>
            <select
              className="select"
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value as Transaction["type"] | "all");
                setPage(1);
              }}
            >
              {typeOptions.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label}
                </option>
              ))}
            </select>
            <div className="field">
              <label htmlFor="from-date">ຈາກວັນທີ</label>
              <input id="from-date" type="date" className="input" value={fromDate} onChange={(e) => updateFilter(setFromDate)(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="to-date">ຫາວັນທີ</label>
              <input id="to-date" type="date" className="input" value={toDate} onChange={(e) => updateFilter(setToDate)(e.target.value)} />
            </div>
            <button className="btn sm" onClick={handleExport}>
              <Download size={14} /> ສົ່ງອອກ CSV
            </button>
          </section>

          <section className="panel">
            {pageItems.length === 0 ? (
              <EmptyState title="ບໍ່ພົບລາຍການ" description="ລອງປັບຕົວກອງ" />
            ) : (
              <div className="table-wrap">
                <table className="data">
                  <thead>
                    <tr>
                      <th>ວັນທີ</th>
                      <th>ຜູ້ຮ່ວມສະໜັບສະໜູນ</th>
                      <th>ປະເພດ</th>
                      <th>ວິທີຊຳລະ</th>
                      <th>ໝາຍເຫດ</th>
                      <th style={{ textAlign: "right" }}>ຈຳນວນເງິນ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageItems.map((tx) => (
                      <tr key={tx.id}>
                        <td>{formatLaoDate(tx.transaction_date)}</td>
                        <td>{tx.public_display_name ?? "ບໍ່ລະບຸ"}</td>
                        <td>
                          <TxTypeBadge type={tx.type} />
                        </td>
                        <td>{tx.payment_method ?? "-"}</td>
                        <td>{tx.note_public ?? "-"}</td>
                        <td className={`tx-amount ${tx.type === "contribution" ? "positive" : "negative"}`} style={{ textAlign: "right" }}>
                          {tx.type === "contribution" ? "+" : "-"}
                          {formatLak(tx.amount_lak)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {filtered.length > PAGE_SIZE ? (
              <div className="section-head" style={{ marginTop: 12 }}>
                <span style={{ color: "var(--muted)", fontSize: "0.85rem" }}>
                  ໜ້າ {currentPage} ຈາກ {totalPages} ({filtered.length} ລາຍການ)
                </span>
                <div className="btn-row">
                  <button className="btn sm" disabled={currentPage <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                    <ChevronLeft size={14} /> ກ່ອນໜ້າ
                  </button>
                  <button className="btn sm" disabled={currentPage >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
                    ຕໍ່ໄປ <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            ) : null}
          </section>
        </>
      )}
    </div>
  );
}
