import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Coins, PiggyBank, RefreshCw, Search, Target, Users } from "lucide-react";
import { useFunds, useSummary } from "../hooks/useFundMonitor";
import { formatLak } from "../lib/format";
import { StatCard } from "../components/StatCard";
import { ProgressBar } from "../components/ProgressBar";
import { FundStatusBadge } from "../components/StatusBadge";
import { CardSkeletonGrid, StatSkeletonGrid } from "../components/Skeletons";
import { EmptyState, ErrorState } from "../components/States";
import type { Fund } from "../types/api";

const filters: { key: Fund["status"] | "all"; label: string }[] = [
  { key: "all", label: "ທັງໝົດ" },
  { key: "active", label: "ກຳລັງດຳເນີນ" },
  { key: "completed", label: "ສຳເລັດແລ້ວ" },
  { key: "paused", label: "ຢຸດຊົ່ວຄາວ" }
];

export function HomePage() {
  const funds = useFunds();
  const summary = useSummary();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<Fund["status"] | "all">("all");

  const visibleFunds = useMemo(() => {
    const list = funds.data ?? [];
    const term = search.trim().toLowerCase();
    return list.filter((fund) => {
      const matchesStatus = statusFilter === "all" || fund.status === statusFilter;
      const matchesSearch =
        !term || fund.name.toLowerCase().includes(term) || fund.short_description.toLowerCase().includes(term);
      return matchesStatus && matchesSearch;
    });
  }, [funds.data, search, statusFilter]);

  const lastUpdated = funds.dataUpdatedAt ? new Date(funds.dataUpdatedAt).toLocaleTimeString("lo-LA") : null;

  return (
    <div className="page">
      <section className="hero">
        <h1>ກວດສອບກອງທຶນຄອບຄົວ</h1>
        <p>ເວັບນີ້ແສດງຂໍ້ມູນແບບອ່ານຢ່າງດຽວ ແລະຄຳນວນຈາກທຸລະກຳທີ່ຢູ່ໃນ Google Sheets ທີ່ຖືກຈຳກັດ.</p>
        <div className="btn-row">
          <button className="btn sm" onClick={() => { funds.refetch(); summary.refetch(); }}>
            <RefreshCw size={14} /> ໂຫລດຂໍ້ມູນໃໝ່
          </button>
          {lastUpdated ? <span className="callout" style={{ padding: "6px 12px" }}>ອັບເດດລ່າສຸດ: {lastUpdated}</span> : null}
        </div>
      </section>

      {summary.isLoading ? (
        <StatSkeletonGrid />
      ) : summary.isError ? (
        <ErrorState description="ບໍ່ສາມາດໂຫລດຂໍ້ມູນສະຫຼຸບໄດ້" onRetry={() => summary.refetch()} />
      ) : (
        <section className="stats-grid">
          <StatCard icon={<Target size={16} />} label="ກອງທຶນທີ່ເປີດ" value={String(summary.data?.activeFundCount ?? 0)} sub={`ສຳເລັດແລ້ວ ${summary.data?.completedFundCount ?? 0}`} />
          <StatCard icon={<Coins size={16} />} label="ເງິນເປົ້າໝາຍລວມ" value={formatLak(summary.data?.totalGoalAmountLak ?? 0)} />
          <StatCard icon={<PiggyBank size={16} />} label="ເງິນທີ່ຮວບຮວມ" value={formatLak(summary.data?.totalCollectedAmountLak ?? 0)} />
          <StatCard icon={<Users size={16} />} label="ຜູ້ຮ່ວມສະໜັບສະໜູນ" value={String(summary.data?.contributorCount ?? 0)} />
        </section>
      )}

      <section className="toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            className="input"
            placeholder="ຄົ້ນຫາກອງທຶນ..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="ຄົ້ນຫາກອງທຶນ"
          />
        </div>
        <div className="chip-row">
          {filters.map((filter) => (
            <button
              key={filter.key}
              className={`chip ${statusFilter === filter.key ? "active" : ""}`}
              onClick={() => setStatusFilter(filter.key)}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </section>

      {funds.isLoading ? (
        <CardSkeletonGrid />
      ) : funds.isError ? (
        <ErrorState description="ບໍ່ສາມາດໂຫລດລາຍການກອງທຶນໄດ້" onRetry={() => funds.refetch()} />
      ) : visibleFunds.length === 0 ? (
        <EmptyState title="ບໍ່ພົບກອງທຶນ" description="ລອງປ່ຽນຄຳຄົ້ນຫາ ຫຼືຕົວກອງສະຖານະ" />
      ) : (
        <section className="card-grid">
          {visibleFunds.map((fund) => (
            <Link to={`/funds/${fund.slug}`} key={fund.id} className="fund-card" style={{ color: "inherit" }}>
              <div className="fund-card-top">
                <h2>{fund.name}</h2>
                <FundStatusBadge status={fund.status} />
              </div>
              <p className="desc">{fund.short_description}</p>
              <ProgressBar percent={fund.summary?.progress_bar_percent ?? 0} />
              <div className="amounts">
                <strong>{formatLak(fund.summary?.current_amount ?? 0)}</strong>
                <span>/ {formatLak(fund.goal_amount_lak)}</span>
              </div>
              <div className="fund-card-footer">
                <span>{Math.round(fund.summary?.progress_bar_percent ?? 0)}% ສຳເລັດ</span>
                <span className="fund-card-cta">ເບິ່ງລາຍລະອຽດ →</span>
              </div>
            </Link>
          ))}
        </section>
      )}
    </div>
  );
}
