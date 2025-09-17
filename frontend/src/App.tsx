import { NavLink, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Categories from "./pages/Categories";

export default function App() {
  return (
    <>
      <header className="header">
        <div className="container" style={{ paddingTop: 12, paddingBottom: 12 }}>
          <div className="brand">
            <span className="badge" />
            <div>Budget Tracker</div>
          </div>
          <nav>
            <NavLink to="/" end className={({ isActive }) => "navlink" + (isActive ? " active" : "")}>
              Dashboard
            </NavLink>
            <NavLink to="/transactions" className={({ isActive }) => "navlink" + (isActive ? " active" : "")}>
              Transactions
            </NavLink>
            <NavLink to="/categories" className={({ isActive }) => "navlink" + (isActive ? " active" : "")}>
              Categories
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="container" style={{ paddingTop: 24 }}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/categories" element={<Categories />} />
        </Routes>
      </main>
    </>
  );
}
