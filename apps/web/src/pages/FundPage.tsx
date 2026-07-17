import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowLeft, Calendar, Download, Share2, TrendingDown, TrendingUp, Users } from "lucide-react";
import { useFund } from "../hooks/useFundMonitor";
import { formatLak, formatLakCompact, formatLaoDate } from "../lib/format";
import { contributorSummary, monthlyContributionSeries } from "../lib/calculations";
import { StatCard } from "../components/StatCard";
import { ProgressBar } from "../components/ProgressBar";
import { FundStatusBadge } from "../components/StatusBadge";
import { EmptyState, ErrorState } from "../components/States";
import { LineSkeletons, StatSkeletonGrid } from "../components/Skeletons";
import { toCsv, downloadCsv } from "../lib/csv";
import { shareOrCopyLink } from "../lib/share";

export function FundPage() {
  const { slug = "" } = useParams();
  const query = useFund(slug);
  const fund = query.data;
  const [shareMessage, setShareMessage] = useState("");

  const monthlySeries = useMemo(() => monthlyContributionSeries(fund?.transactions ?? []), [fund?.transactions]);
  const contributors = useMemo(() => contributorSummary(fund?.transactions ?? []), [fund?.transactions]);

  if (query.isLoading) {
    return (
      <div className="page">
        <StatSkeletonGrid />
        <div className="panel">
          <LineSkeletons />
        </div>
      </div>
    );
  }

  if (query.isError) {
    return (
      <div className="page">
        <Link to="/" className="back-link">
          <ArrowLeft size={16} /> ກັບ
        </Link>
        <ErrorState description="ບໍ່ສາມາດໂຫລດຂໍ້ມູນກອງທຶນໄດ້" onRetry={() => query.refetch()} />
      </div>
    );
  }

  if (!fund) {
    return (
      <div className="page">
        <Link to="/" className="back-link">
          <ArrowLeft size={16} /> ກັບ
        </Link>
        <EmptyState title="ບໍ່ພົບກອງທຶນ" description="ອາດຖືກລຶບ ຫຼືປ່ຽນເປັນສ່ວນຕົວແລ້ວ" />
      </div>
    );
  }

  const summary = fund.summary;
  const daysRemaining = summary?.days_remaining;

  async function handleShare() {
    const result = await shareOrCopyLink(fund!.name, window.location.href);
    setShareMessage(result === "copied" ? "ສຳເນົາລິ້ງແລ້ວ" : result === "shared" ? "ແບ່ງປັນແລ້ວ" : "");
    if (result !== "failed") setTimeout(() => setShareMessage(""), 2500);
  }

  function handleExport() {
    const csv = toCsv(
      ["ວັນທີ", "ຜູ້ຮ່ວມສະໜັບສະໜູນ", "ປະເພດ", "ຈຳນວນເງິນ (ກີບ)", "ວິທີຊຳລະ", "ໝາຍເຫດ"],
      (fund!.transactions ?? []).map((tx) => [
        tx.transaction_date,
        tx.public_display_name ?? "ບໍ່ລະບຸ",
        tx.type,
        tx.amount_lak,
        tx.payment_method ?? "",
        tx.note_public ?? ""
      ])
    );
    downloadCsv(`${fund!.slug}-transactions.csv`, csv);
  }

  return (
    <div className="page">
      <Link to="/" className="back-link">
        <ArrowLeft size={16} /> ກັບໄປໜ້າຫຼັກ
      </Link>

      <section className="panel" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div className="section-head">
          <div>
            <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 4 }}>
              <h1 style={{ margin: 0 }}>{fund.name}</h1>
              <FundStatusBadge status={fund.status} />
            </div>
            {fund.owner_display_name ? <p style={{ margin: 0, color: "var(--muted)" }}>ດູແລໂດຍ {fund.owner_display_name}</p> : null}
          </div>
          <div className="btn-row">
            <button className="btn sm" onClick={handleShare}>
              <Share2 size={14} /> ແບ່ງປັນ
            </button>
            <button className="btn sm" onClick={handleExport}>
              <Download size={14} /> ສົ່ງອອກ CSV
            </button>
          </div>
        </div>
        {shareMessage ? <span className="callout info" style={{ width: "fit-content" }}>{shareMessage}</span> : null}
        {fund.description ? <p>{fund.description}</p> : null}

        <ProgressBar percent={summary?.progress_bar_percent ?? 0} size="lg" />
        <div className="fund-card-footer" style={{ marginTop: -6 }}>
          <span>{formatLak(summary?.current_amount ?? 0)} ຈາກ {formatLak(fund.goal_amount_lak)}</span>
          <span>{Math.round(summary?.progress_bar_percent ?? 0)}%</span>
        </div>

        <div className="stats-grid">
          <StatCard icon={<TrendingUp size={16} />} label="ຮວບຮວມໄດ້" value={formatLak(summary?.current_amount ?? 0)} sub={formatLakCompact(summary?.current_amount ?? 0)} />
          <StatCard label="ເປົ້າໝາຍ" value={formatLak(fund.goal_amount_lak)} sub={formatLakCompact(fund.goal_amount_lak)} />
          <StatCard icon={<TrendingDown size={16} />} label="ເຫຼືອ" value={formatLak(summary?.remaining_amount ?? 0)} sub={formatLakCompact(summary?.remaining_amount ?? 0)} />
          <StatCard
            icon={<Calendar size={16} />}
            label="ວັນທີເປົ້າໝາຍ"
            value={fund.target_date ? formatLaoDate(fund.target_date) : "ບໍ່ກຳນົດ"}
            sub={daysRemaining !== null && daysRemaining !== undefined ? `ເຫຼືອ ${daysRemaining} ວັນ` : undefined}
          />
        </div>
        <p style={{ margin: 0, color: "var(--muted)", fontSize: "0.85rem" }}>
          ເລີ່ມ: {formatLaoDate(fund.start_date)} · ອັບເດດລ່າສຸດ: {formatLaoDate(fund.updated_at)}
        </p>
      </section>

      {monthlySeries.length > 0 ? (
        <section className="panel">
          <div className="section-head">
            <h2>ສະຫຼຸບເງິນປະກອບແຕ່ລະເດືອນ</h2>
          </div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlySeries} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" stroke="var(--muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => formatLakCompact(v)} width={64} />
                <Tooltip
                  formatter={(value: number) => [formatLak(value), "ຍອດປະກອບ"]}
                  contentStyle={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 10, color: "var(--text)" }}
                />
                <Bar dataKey="total" fill="var(--accent)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      ) : null}

      <div className="stats-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
        {fund.milestones && fund.milestones.length > 0 ? (
          <section className="panel">
            <div className="section-head">
              <h2>ຂັ້ນຕອນສຳຄັນ</h2>
            </div>
            <ul className="list">
              {[...fund.milestones]
                .sort((a, b) => a.sort_order - b.sort_order)
                .map((milestone) => (
                  <li key={milestone.id} className={`milestone ${milestone.status}`}>
                    <span className="milestone-dot" />
                    <div className="milestone-body">
                      <div className="milestone-title">{milestone.title}</div>
                      <div className="milestone-meta">
                        {milestone.target_amount_lak ? formatLak(milestone.target_amount_lak) : ""}
                        {milestone.target_date ? ` · ${formatLaoDate(milestone.target_date)}` : ""}
                      </div>
                    </div>
                  </li>
                ))}
            </ul>
          </section>
        ) : null}

        {fund.show_contributors && contributors.length > 0 ? (
          <section className="panel">
            <div className="section-head">
              <h2>
                <Users size={16} style={{ verticalAlign: "-2px", marginRight: 6 }} />
                {fund.show_leaderboard ? "ອັນດັບຜູ້ຮ່ວມສະໜັບສະໜູນ" : "ຜູ້ຮ່ວມສະໜັບສະໜູນ"}
              </h2>
            </div>
            {(fund.show_leaderboard ? contributors : [...contributors].sort((a, b) => a.name.localeCompare(b.name))).map((c, i) => (
              <div className="contributor-row" key={c.name}>
                <div className="contributor-rank">
                  {fund.show_leaderboard ? <span className="rank-badge">{i + 1}</span> : null}
                  <span>{c.name}</span>
                </div>
                <strong>{formatLak(c.total)}</strong>
              </div>
            ))}
          </section>
        ) : null}
      </div>

      {fund.show_transactions ? (
        <section className="panel">
          <div className="section-head">
            <h2>ລາຍການລ່າສຸດ</h2>
            <Link to={`/funds/${fund.slug}/transactions`}>ເບິ່ງທັງໝົດ →</Link>
          </div>
          {fund.transactions && fund.transactions.length > 0 ? (
            <ul className="list">
              {fund.transactions.slice(0, 5).map((tx) => (
                <li key={tx.id} className="tx-row">
                  <span className="tx-date">{formatLaoDate(tx.transaction_date)}</span>
                  <span className="tx-main">
                    <span className="tx-name">{tx.public_display_name ?? "ບໍ່ລະບຸ"}</span>
                    <span className="tx-note">{tx.note_public}</span>
                  </span>
                  <span className={`tx-amount ${tx.type === "contribution" ? "positive" : "negative"}`}>
                    {tx.type === "contribution" ? "+" : "-"}
                    {formatLak(tx.amount_lak)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="ຍັງບໍ່ມີລາຍການ" />
          )}
        </section>
      ) : null}

      {fund.announcements && fund.announcements.length > 0 ? (
        <section className="panel">
          <div className="section-head">
            <h2>ປະກາດ</h2>
          </div>
          <ul className="list">
            {fund.announcements.map((item) => (
              <li key={item.id} style={{ padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
                <div style={{ fontWeight: 700 }}>{item.title}</div>
                <p style={{ margin: "4px 0 0", color: "var(--muted)" }}>{item.content}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <p className="callout">
        ຂໍ້ມູນນີ້ຄຳນວນຈາກທຸລະກຳທີ່ຢືນຢັນແລ້ວເທົ່ານັ້ນ. ເວັບໄຊທ໌ນີ້ບໍ່ຮັບເງິນ ແລະບໍ່ຖືເງິນຂອງທ່ານໃດໆ.
      </p>
    </div>
  );
}
