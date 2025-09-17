import { useEffect, useState } from "react";
import api from "../lib/api";
import { money } from "../lib/format";

type Summary = {
  month?: string;
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  expensesByCategory: Record<string, number>;
};

export default function Dashboard() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [month, setMonth] = useState<string>("");

  async function load() {
    const url = month ? `/summary?month=${month}` : "/summary";
    const res = await api.get<Summary>(url);
    setSummary(res.data);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="grid">
      <div className="card">
        <div className="controls" style={{ marginBottom: 12 }}>
          <input
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            placeholder="YYYY-MM (e.g. 2025-09)"
          />
          <button onClick={load}>Refresh</button>
          {summary?.month ? <span className="tag">Month: {summary.month}</span> : null}
        </div>

        {!summary ? (
          <p>Loading summary…</p>
        ) : (
          <>
            <div className="grid grid-3">
              <div className="card">
                <div className="kpi income">{money(summary.totalIncome)}</div>
                <div className="kpi muted">Income</div>
              </div>
              <div className="card">
                <div className="kpi expense">{money(summary.totalExpenses)}</div>
                <div className="kpi muted">Expenses</div>
              </div>
              <div className="card">
                <div className="kpi">{money(summary.balance)}</div>
                <div className="kpi muted">Balance</div>
              </div>
            </div>

            <div style={{ marginTop: 16 }}>
              <h3 style={{ marginBottom: 8 }}>Expenses by Category</h3>
              <table className="table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Spent</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(summary.expensesByCategory).map(([name, cents]) => (
                    <tr key={name}>
                      <td>{name}</td>
                      <td>{money(cents)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
