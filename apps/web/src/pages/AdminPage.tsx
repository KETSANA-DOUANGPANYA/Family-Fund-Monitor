import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut, ShieldCheck } from "lucide-react";
import { useAdminAuth } from "../hooks/useAdminAuth";
import { useFunds } from "../hooks/useFundMonitor";
import { addTransaction, AdminApiError, listContributorsAdmin, verifyAdminSession } from "../lib/adminClient";
import { txTypeLabelOf } from "../components/StatusBadge";
import type { AdminContributor, NewTransactionInput, Transaction } from "../types/api";

const TX_TYPES: Transaction["type"][] = ["contribution", "withdrawal", "expense", "adjustment", "refund"];
const PAYMENT_METHODS: NonNullable<NewTransactionInput["payment_method"]>[] = ["cash", "bank_transfer", "qr", "other"];

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function LoginForm({ onSignedIn }: { onSignedIn: (username: string, password: string, contributors: AdminContributor[]) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const contributors = await verifyAdminSession({ username, password });
      onSignedIn(username, password, contributors);
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : "ບໍ່ສາມາດເຂົ້າສູ່ລະບົບໄດ້");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 320 }}>
      <p style={{ margin: 0, color: "var(--muted)" }}>ເຂົ້າສູ່ລະບົບດ້ວຍຊື່ຜູ້ໃຊ້ ແລະລະຫັດຜ່ານຂອງຜູ້ດູແລ</p>
      <div className="field">
        <label htmlFor="username">ຊື່ຜູ້ໃຊ້</label>
        <input id="username" className="input" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required />
      </div>
      <div className="field">
        <label htmlFor="password">ລະຫັດຜ່ານ</label>
        <input
          id="password"
          type="password"
          className="input"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />
      </div>
      {error ? <p className="callout" style={{ color: "var(--danger)" }}>{error}</p> : null}
      <button className="btn primary" type="submit" disabled={submitting} style={{ alignSelf: "flex-start" }}>
        {submitting ? "ກຳລັງກວດສອບ..." : "ເຂົ້າສູ່ລະບົບ"}
      </button>
    </form>
  );
}

export function AdminPage() {
  const { session, signIn, signOut } = useAdminAuth();
  const funds = useFunds();
  const queryClient = useQueryClient();

  const [contributors, setContributors] = useState<AdminContributor[]>([]);
  const [contributorsError, setContributorsError] = useState("");

  const [fundId, setFundId] = useState("");
  const [type, setType] = useState<Transaction["type"]>("contribution");
  const [transactionDate, setTransactionDate] = useState(todayIso());
  const [amount, setAmount] = useState("");
  const [contributorId, setContributorId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [publicReference, setPublicReference] = useState("");
  const [notePublic, setNotePublic] = useState("");
  const [notePrivate, setNotePrivate] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    if (!session) {
      setContributors([]);
      return;
    }
    let cancelled = false;
    listContributorsAdmin(session)
      .then((list) => {
        if (!cancelled) setContributors(list);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const message = error instanceof AdminApiError ? error.message : "ບໍ່ສາມາດໂຫລດລາຍຊື່ຜູ້ຮ່ວມສະໜັບສະໜູນໄດ້";
        setContributorsError(message);
      });
    return () => {
      cancelled = true;
    };
  }, [session]);

  useEffect(() => {
    if (!fundId && funds.data && funds.data.length > 0) {
      setFundId(funds.data[0].id);
    }
  }, [funds.data, fundId]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!session) return;
    setFormError("");
    setSuccessMessage("");

    const amountNumber = Number(amount);
    if (!fundId) {
      setFormError("ກະລຸນາເລືອກກອງທຶນ");
      return;
    }
    if (!Number.isInteger(amountNumber) || amountNumber <= 0) {
      setFormError("ຈຳນວນເງິນຕ້ອງເປັນຕົວເລກຈຳນວນເຕັມທີ່ຫຼາຍກວ່າ 0");
      return;
    }

    const input: NewTransactionInput = {
      fund_id: fundId,
      type,
      transaction_date: transactionDate,
      amount_lak: amountNumber,
      contributor_id: contributorId || undefined,
      payment_method: (paymentMethod || undefined) as NewTransactionInput["payment_method"],
      public_reference: publicReference || undefined,
      note_public: notePublic || undefined,
      note_private: notePrivate || undefined
    };

    setSubmitting(true);
    try {
      await addTransaction(session, input);
      setSuccessMessage("ບັນທຶກທຸລະກຳສຳເລັດແລ້ວ");
      setAmount("");
      setPublicReference("");
      setNotePublic("");
      setNotePrivate("");
      await queryClient.invalidateQueries({ queryKey: ["funds"] });
      await queryClient.invalidateQueries({ queryKey: ["summary"] });
      await queryClient.invalidateQueries({ queryKey: ["fund"] });
    } catch (error) {
      if (error instanceof AdminApiError) {
        if (error.code === "UNAUTHORIZED") {
          setFormError("ຊື່ຜູ້ໃຊ້ ຫຼື ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ ກະລຸນາເຂົ້າສູ່ລະບົບໃໝ່");
          signOut();
        } else {
          setFormError(error.message);
        }
      } else {
        setFormError("ເກີດຂໍ້ຜິດພາດທີ່ບໍ່ຄາດຄິດ");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page">
      <section className="panel" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div className="section-head">
          <h1 style={{ margin: 0 }}>
            <ShieldCheck size={20} style={{ verticalAlign: "-3px", marginRight: 8 }} />
            ໜ້າຜູ້ດູແລລະບົບ
          </h1>
          {session ? (
            <button className="btn sm" onClick={signOut}>
              <LogOut size={14} /> {session.username}
            </button>
          ) : null}
        </div>

        {!session ? (
          <LoginForm
            onSignedIn={(username, password, initialContributors) => {
              signIn({ username, password });
              setContributors(initialContributors);
            }}
          />
        ) : (
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div className="stats-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
              <div className="field">
                <label htmlFor="fund">ກອງທຶນ</label>
                <select id="fund" className="select" value={fundId} onChange={(e) => setFundId(e.target.value)} required>
                  <option value="" disabled>
                    ເລືອກກອງທຶນ
                  </option>
                  {funds.data?.map((fund) => (
                    <option key={fund.id} value={fund.id}>
                      {fund.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="type">ປະເພດ</label>
                <select id="type" className="select" value={type} onChange={(e) => setType(e.target.value as Transaction["type"])}>
                  {TX_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {txTypeLabelOf(t)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="date">ວັນທີ</label>
                <input
                  id="date"
                  type="date"
                  className="input"
                  value={transactionDate}
                  onChange={(e) => setTransactionDate(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="amount">ຈຳນວນເງິນ (ກີບ)</label>
                <input
                  id="amount"
                  type="number"
                  min="1"
                  step="1"
                  className="input"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="contributor">ຜູ້ຮ່ວມສະໜັບສະໜູນ</label>
                <select id="contributor" className="select" value={contributorId} onChange={(e) => setContributorId(e.target.value)}>
                  <option value="">ບໍ່ລະບຸ</option>
                  {contributors.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.display_name} {c.public_alias ? `(${c.public_alias})` : ""}
                    </option>
                  ))}
                </select>
                {contributorsError ? <span style={{ color: "var(--danger)", fontSize: "0.8rem" }}>{contributorsError}</span> : null}
              </div>

              <div className="field">
                <label htmlFor="payment">ວິທີຊຳລະ</label>
                <select id="payment" className="select" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                  <option value="">ບໍ່ລະບຸ</option>
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field">
              <label htmlFor="reference">ເລກອ້າງອີງ (ຖ້າມີ)</label>
              <input id="reference" className="input" value={publicReference} onChange={(e) => setPublicReference(e.target.value)} />
            </div>

            <div className="field">
              <label htmlFor="notePublic">ໝາຍເຫດສາທາລະນະ</label>
              <input id="notePublic" className="input" value={notePublic} onChange={(e) => setNotePublic(e.target.value)} />
            </div>

            <div className="field">
              <label htmlFor="notePrivate">ໝາຍເຫດພາຍໃນ (ຈະບໍ່ສະແດງຕໍ່ສາທາລະນະ)</label>
              <input id="notePrivate" className="input" value={notePrivate} onChange={(e) => setNotePrivate(e.target.value)} />
            </div>

            {formError ? <p className="callout" style={{ color: "var(--danger)" }}>{formError}</p> : null}
            {successMessage ? <p className="callout info">{successMessage}</p> : null}

            <button className="btn primary" type="submit" disabled={submitting} style={{ alignSelf: "flex-start" }}>
              {submitting ? "ກຳລັງບັນທຶກ..." : "ບັນທຶກທຸລະກຳ"}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
