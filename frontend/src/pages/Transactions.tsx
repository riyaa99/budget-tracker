import { useEffect, useState } from "react";
import api from "../lib/api";
import { money } from "../lib/format";

type Category = { id: string; name: string; type: "income" | "expense" };
type Txn = {
  id: string;
  amountCents: number;
  type: "income" | "expense";
  categoryId?: string;
  occurredAt: string;
  notes?: string;
  category?: Category;
};

export default function Transactions() {
  const [txns, setTxns] = useState<Txn[]>([]);
  const [cats, setCats] = useState<Category[]>([]);
  const [month, setMonth] = useState<string>("");

  // form state
  const [amount, setAmount] = useState<string>("");
  const [type, setType] = useState<"income" | "expense">("expense");
  const [categoryId, setCategoryId] = useState<string>("");
  const [occurredAt, setOccurredAt] = useState<string>("");
  const [notes, setNotes] = useState<string>("");

  async function loadTxns() {
    const url = month ? `/transactions?month=${month}` : "/transactions";
    const res = await api.get<Txn[]>(url);
    setTxns(res.data);
  }
  async function loadCategories() {
    const res = await api.get<Category[]>("/categories");
    setCats(res.data);
  }

  useEffect(() => {
    loadTxns();
    loadCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function addTxn(e: React.FormEvent) {
    e.preventDefault();
    if (!amount) return;
    const body = {
      amountCents: Math.round(Number(amount) * 100),
      type,
      categoryId: categoryId || undefined,
      occurredAt: occurredAt || new Date().toISOString(),
      notes: notes || undefined,
    };
    await api.post("/transactions", body);
    setAmount(""); setNotes(""); setOccurredAt("");
    loadTxns();
  }

  return (
    <div className="grid">
      <div className="card">
        <div className="controls" style={{ marginBottom: 12 }}>
          <input
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            placeholder="YYYY-MM"
          />
          <button className="ghost" onClick={loadTxns}>Filter</button>
        </div>

        <form onSubmit={addTxn} className="card" style={{ marginBottom: 16 }}>
          <h3 style={{ marginTop: 0 }}>Add transaction</h3>
          <div className="controls">
            <input
              placeholder="Amount (₹)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <select value={type} onChange={(e) => setType(e.target.value as any)}>
              <option value="expense">expense</option>
              <option value="income">income</option>
            </select>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">(no category)</option>
              {cats.filter(c => c.type === type).map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <input
              type="datetime-local"
              value={occurredAt}
              onChange={(e) => setOccurredAt(e.target.value)}
            />
            <input placeholder="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
            <button type="submit">Add</button>
          </div>
        </form>

        <table className="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Category</th>
              <th>Amount</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {txns.map((t) => (
              <tr key={t.id}>
                <td>{new Date(t.occurredAt).toLocaleString()}</td>
                <td className={t.type === "income" ? "income" : "expense"}>{t.type}</td>
                <td>{t.category?.name ?? "-"}</td>
                <td>{money(t.amountCents)}</td>
                <td>{t.notes ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
