import { useEffect, useState } from "react";
import api from "../lib/api";

type Category = {
  id: string;
  name: string;
  type: "income" | "expense";
  color: string;
  createdAt: string;
};

export default function Categories() {
  const [cats, setCats] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [type, setType] = useState<"income" | "expense">("expense");
  const [color, setColor] = useState("#6366f1");

  async function load() {
    const res = await api.get<Category[]>("/categories");
    setCats(res.data);
  }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!name) return;
    await api.post("/categories", { name, type, color });
    setName("");
    load();
  }

  return (
    <div className="grid">
      <div className="card">
        <form onSubmit={add} className="card" style={{ marginBottom: 16 }}>
          <h3 style={{ marginTop: 0 }}>Add category</h3>
          <div className="controls">
            <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
            <select value={type} onChange={(e) => setType(e.target.value as any)}>
              <option value="expense">expense</option>
              <option value="income">income</option>
            </select>
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
            <button type="submit">Add</button>
          </div>
        </form>

        <div className="grid grid-3">
          {cats.map((c) => (
            <div key={c.id} className="card">
              <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                <span style={{
                  display:"inline-block", width:14, height:14, borderRadius:4,
                  background:c.color, border:"1px solid var(--border)"
                }} />
                <strong>{c.name}</strong>
                <span className="tag">{c.type}</span>
              </div>
              <div style={{ color:"var(--muted)", marginTop:8, fontSize:13 }}>
                Created {new Date(c.createdAt).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
