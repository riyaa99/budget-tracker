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

// ----------------- CATEGORIES -----------------
// Create a category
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

// Get all categories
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
// Create a transaction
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
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create transaction" });
  }
});

// Get all transactions
app.get("/transactions", async (req, res) => {
  try {
    const transactions = await prisma.transaction.findMany({
      include: { category: true },
    });
    res.json(transactions);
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

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

