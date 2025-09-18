Budget Tracker

A simple, clean, and intuitive budget tracking web application built using modern web technologies. This project helps users track their income, expenses, and balance, offering an overview of their financial status in real time.

---

## 📹 Demo Video
Watch the demo of the Budget Tracker application here:
👉 **[Google Drive – Demo](https://drive.google.com/drive/folders/1AKXd42jsxNN-qZ3FCHshLQ0deacLF3Ei?usp=sharing)**

---

## 📂 Project Structure

This project consists of two main parts: the **backend** and the **frontend**. Here’s how they are structured:

budget-tracker/
├── backend/          # Server-side logic (Express + Prisma)
└── frontend/         # Client-side app (React + Vite + Tailwind CSS)

### Backend:
- **Node.js + Express**: For building REST APIs.
- **TypeScript**: For type safety and better code quality.
- **Prisma (SQLite)**: For database management and easy queries.

### Frontend:
- **React**: A JavaScript library for building user interfaces.
- **Vite**: A fast build tool and development server.
- **Tailwind CSS**: A utility-first CSS framework for rapid styling.

---

## 🚀 Getting Started

### Prerequisites:
Before you start, ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v14 or above)
- [pnpm](https://pnpm.io/) (A fast and efficient package manager)

### 1️⃣ Start the Backend

Navigate to the `backend` folder and run the following commands:

```bash
cd backend
pnpm install   # Install dependencies
pnpm dev       # Start the backend server

This will start the backend server, and it will be accessible at http://localhost:4000.

2️⃣ Start the Frontend

Now, navigate to the frontend folder and run these commands:

cd frontend
pnpm install   # Install dependencies
pnpm dev       # Start the frontend application

This will start the frontend application, and it will be accessible at http://localhost:5173.

⸻

🔗 Useful API Endpoints (for dev)

Here are some useful endpoints provided by the backend API:
	•	GET /summary: Retrieves total income, total expenses, and the balance. It can also fetch data by category.
	•	Example: /summary?month=2025-09
	•	GET /transactions: Retrieves a list of transactions.
	•	Example: /transactions?month=2025-09
	•	GET /transactions/recent: Retrieves the most recent transactions.

You can customize the API calls by passing query parameters like ?month=YYYY-MM for filtering transactions by month.

⸻

🛠️ Technologies Used
	•	Backend: Node.js, Express, TypeScript, Prisma, SQLite
	•	Frontend: React, Vite, Tailwind CSS
	•	Other Tools: pnpm, Git

⸻

📦 Installation

To get the project running locally:
	1.	Clone the repository:

git clone https://github.com/riyaa99/budget-tracker.git


	2.	Navigate into the project directory:

cd budget-tracker


	3.	Follow the steps in the Getting Started section for both the backend and frontend.

⸻


Notes:
	•	To run the project, make sure to have pnpm installed on your system. If you don’t have it, you can install it globally using the command:

npm install -g pnpm


---
