import express from "express";
import cors from "cors";
import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

// ----------------- ROOT -----------------
app.get("/", (req, res) => {
  res.json({ message: "Backend is working!" });
});

// Helper: month -> [start,end)
function monthRange(ym: string) {
  const [year, m] = ym.split("-").map(Number);
  const start = new Date(Date.UTC(year, m - 1, 1, 0, 0, 0));
  const end = new Date(Date.UTC(year, m, 1, 0, 0, 0));
  return { start, end };
}

// ----------------- CATEGORIES -----------------

// Create
app.post("/categories", async (req, res) => {
  try {
    const { name, type, color } = req.body;
    const category = await prisma.category.create({
      data: { name, type, color },
    });
    res.json(category);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create category" });
  }
});

// List
app.get("/categories", async (req, res) => {
  try {
    const categories = await prisma.category.findMany();
    res.json(categories);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch categories" });
  }
});

// Update
app.put("/categories/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, type, color } = req.body;
    const category = await prisma.category.update({
      where: { id },
      data: { name, type, color },
    });
    res.json(category);
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: "Failed to update category" });
  }
});

// Delete (simple safety: block when transactions exist)
app.delete("/categories/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const count = await prisma.transaction.count({ where: { categoryId: id } });
    if (count > 0) {
      return res.status(400).json({
        error:
          "Cannot delete category that has transactions. Move or delete those transactions first.",
      });
    }

    await prisma.category.delete({ where: { id } });
    res.json({ ok: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete category" });
  }
});

// Category transactions (optional month filter)
app.get("/categories/:id/transactions", async (req, res) => {
  try {
    const { id } = req.params;
    const { month } = req.query as { month?: string };

    const where: any = { categoryId: id };
    if (month) {
      const { start, end } = monthRange(month);
      where.occurredAt = { gte: start, lt: end };
    }

    const txns = await prisma.transaction.findMany({
      where,
      include: { category: true },
      orderBy: { occurredAt: "desc" },
    });
    res.json(txns);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch category transactions" });
  }
});

// ----------------- TRANSACTIONS -----------------

// Create
app.post("/transactions", async (req, res) => {
  try {
    const { amountCents, type, categoryId, occurredAt, notes } = req.body;
    const txn = await prisma.transaction.create({
      data: {
        amountCents: Number(amountCents),
        type,
        categoryId: categoryId || undefined,
        occurredAt: occurredAt ? new Date(occurredAt) : new Date(),
        notes,
      },
    });
    res.json(txn);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create transaction" });
  }
});

// List (optional month filter)
app.get("/transactions", async (req, res) => {
  try {
    const { month } = req.query as { month?: string };
    const where: any = {};
    if (month) {
      const { start, end } = monthRange(month);
      where.occurredAt = { gte: start, lt: end };
    }
    const transactions = await prisma.transaction.findMany({
      where,
      include: { category: true },
      orderBy: { occurredAt: "desc" },
    });
    res.json(transactions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch transactions" });
  }
});

// Recent
app.get("/transactions/recent", async (req, res) => {
  try {
    const limit = Math.max(1, Math.min(Number(req.query.limit ?? 5), 50));
    const transactions = await prisma.transaction.findMany({
      include: { category: true },
      orderBy: { occurredAt: "desc" },
      take: limit,
    });
    res.json(transactions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch recent transactions" });
  }
});

// Update
app.put("/transactions/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { amountCents, type, categoryId, occurredAt, notes } = req.body;
    const updatedTxn = await prisma.transaction.update({
      where: { id },
      data: {
        amountCents: amountCents !== undefined ? Number(amountCents) : undefined,
        type,
        categoryId: categoryId ?? undefined,
        occurredAt: occurredAt ? new Date(occurredAt) : undefined,
        notes,
      },
    });
    res.json(updatedTxn);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update transaction" });
  }
});

// Delete
app.delete("/transactions/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.transaction.delete({ where: { id } });
    res.json({ message: "Transaction deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete transaction" });
  }
});

// ----------------- SUMMARY -----------------

// Optional month filter: /summary?month=YYYY-MM
app.get("/summary", async (req, res) => {
  try {
    const { month } = req.query as { month?: string };
    const where: any = {};
    if (month) {
      const { start, end } = monthRange(month);
      where.occurredAt = { gte: start, lt: end };
    }

    const transactions = await prisma.transaction.findMany({
      where,
      include: { category: true },
    });

    let totalIncome = 0;
    let totalExpenses = 0;
    const expensesByCategory: Record<string, number> = {};

    transactions.forEach((txn) => {
      if (txn.type === "income") {
        totalIncome += txn.amountCents;
      } else if (txn.type === "expense") {
        totalExpenses += txn.amountCents;
        const categoryName = txn.category?.name || "Uncategorized";
        expensesByCategory[categoryName] =
          (expensesByCategory[categoryName] || 0) + txn.amountCents;
      }
    });

    res.json({
      month: month || "ALL",
      totalIncome,
      totalExpenses,
      balance: totalIncome - totalExpenses,
      expensesByCategory,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch summary" });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
