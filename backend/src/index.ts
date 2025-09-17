import express from "express";
import cors from "cors";
import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

// ----------------- ROOT ROUTE -----------------
app.get("/", (req, res) => {
  res.json({ message: "Backend is working!" });
});

// ----------------- CATEGORIES -----------------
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

app.get("/categories", async (req, res) => {
  try {
    const categories = await prisma.category.findMany();
    res.json(categories);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch categories" });
  }
});

// ----------------- TRANSACTIONS -----------------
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

app.get("/transactions", async (req, res) => {
  try {
    const txns = await prisma.transaction.findMany({
      orderBy: { occurredAt: "desc" },
      include: { category: true },
    });
    res.json(txns);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch transactions" });
  }
});

// ----------------- SUMMARY -----------------
app.get("/summary", async (req, res) => {
  try {
    const transactions = await prisma.transaction.findMany({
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

// ----------------- RECENT TRANSACTIONS -----------------
app.get("/transactions/recent", async (req, res) => {
  try {
    const limit = Math.max(1, Math.min(Number(req.query.limit ?? 5), 50));
    const txns = await prisma.transaction.findMany({
      orderBy: { occurredAt: "desc" },
      take: limit,
      include: { category: true },
    });
    res.json(txns);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch recent transactions" });
  }
});

// ----------------- CATEGORY TRANSACTIONS -----------------
app.get("/categories/:id/transactions", async (req, res) => {
  try {
    const { id } = req.params;
    const { month } = req.query as { month?: string };

    let where: any = { categoryId: id };

    if (month) {
      const [year, m] = month.split("-").map(Number);
      const start = new Date(Date.UTC(year, m - 1, 1, 0, 0, 0));
      const end = new Date(Date.UTC(year, m, 1, 0, 0, 0));
      where.occurredAt = { gte: start, lt: end };
    }

    const txns = await prisma.transaction.findMany({
      where,
      orderBy: { occurredAt: "desc" },
      include: { category: true },
    });

    res.json(txns);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch category transactions" });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
