# FreelanceFlow 🚀

> A modern, full-stack freelance project, client, and payment management SaaS platform built with Next.js 14 App Router, TypeScript, Tailwind CSS, and MongoDB.

![FreelanceFlow Dashboard](https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80)

---

## 🌟 Overview

**FreelanceFlow** is an all-in-one productivity and financial tracking workspace designed for solo freelancers, consultants, and independent agencies. It replaces messy spreadsheets and disjointed tools with a clean, cohesive dashboard inspired by Linear, Notion, and Stripe.

With FreelanceFlow, freelancers can track projects from inception to completion, manage client communication dossiers, break down projects into actionable tasks, share deliverables, and monitor cash flow and outstanding balances in real time.

---

## ✨ Features

### 📊 1. Overview & Real-Time Dashboard
- **5 High-Level KPIs:** Total Clients, Active Projects, Completed Projects, Pending Payments, and Total Earnings calculated from actual database records.
- **Interactive Revenue Chart:** Visual area chart showing revenue trends over time using Recharts.
- **Status Distribution:** Donut chart breakdown of project states (Planning, In Progress, On Hold, Completed, Cancelled).
- **Upcoming Deadlines & Activity:** Real-time list of projects due soonest and recent payments received.

### 👥 2. Client Management (Full CRUD)
- Comprehensive client profiles (Name, Company, Email, Phone, Address, and Custom Notes).
- Instant search filter by name, company, or email.
- **Client Dossier Page:** Drill down to view a specific client's associated projects, total budget, amount paid, and outstanding balance.
- Relational integrity: Cascade delete clean-up for associated projects and payments with confirmation modals.

### 💼 3. Project Management
- Complete project tracking with budgets, deadlines, priority levels, and statuses.
- **Dual View Modes:** Seamlessly switch between a modern **Card Grid View** and a compact **Table List View**.
- Dynamic search and multi-criteria filters (by Status and Priority).
- **Project Details Hub:** Centralized workspace displaying project timeline, client info, associated tasks, deliverables, and payment receipts.

### ✅ 4. Tasks & Milestone Tracking
- Create and assign tasks directly to projects.
- Priority tags: Low, Medium, High.
- Statuses: To Do, In Progress, Completed.
- **Automatic Progress Calculation:** Project progress percentage updates dynamically as tasks are completed.
- Dedicated Tasks hub with overdue task detection and status filtering.

### 📦 5. Deliverables & Handoff Management
- Log project deliverables with submission dates, external links (Figma, GitHub, Google Drive, Dropbox), and review status.
- Review Statuses: Pending, Submitted, Approved, Revision Required.
- Secure, lightweight URL linking without bloating database storage.

### 💳 6. Payment & Financial Tracking
- Record milestone deposits and final payments.
- Associate payments with clients and projects.
- Automated balance calculations: Contract Budget, Total Received, and Outstanding Balance.
- Payment method tracking (Bank Transfer, Credit Card, PayPal, Stripe, Cash, Crypto, Other).

### 📈 7. Reports & Analytics
- Monthly revenue distribution bar charts.
- Client-wise revenue concentration breakdown with progress bars.
- Date range filtering (preset buttons: Last 30 Days, Last 90 Days, This Year, All Time).
- Project status distribution.

### ⚙️ 8. Workspace Settings & Demo Seeding
- Customize freelancer profile and headline.
- **1-Click Demo Data Generator:** Seed realistic clients, projects, tasks, deliverables, and payments directly from the UI or via CLI script.
- **Export Data:** Download a complete JSON backup of your workspace at any time.

---

## 🛠️ Technology Stack

- **Framework:** Next.js 14 (App Router, Server Components & Route Handlers)
- **Language:** TypeScript
- **Styling:** Tailwind CSS & Tailwind Animate
- **UI & Icons:** Lucide React & custom accessible components inspired by shadcn/ui
- **Database:** MongoDB
- **Object Data Modeling (ODM):** Mongoose 8
- **Charts:** Recharts
- **Forms & Validation:** React Hook Form & Zod
- **Notifications:** Sonner

---

## 📁 Project Structure

```text
freelanceflow/
├── backend/
│   ├── config/
│   │   └── db.ts                # Mongoose connection caching & error handling
│   ├── models/
│   │   ├── Client.ts            # Client schema & model
│   │   ├── Project.ts           # Project schema & model
│   │   ├── Task.ts              # Task schema & model
│   │   ├── Deliverable.ts       # Deliverable schema & model
│   │   └── Payment.ts           # Payment transaction schema & model
│   └── utils/
│       ├── apiResponse.ts       # Standardized API response format
│       ├── projectProgress.ts   # Auto-computes project progress from tasks
│       ├── seed.ts              # Realistic database seed dataset
│       └── run-seed.ts          # CLI runner for database seeding
├── public/
│   └── images/                  # Static assets & images
├── src/
│   ├── app/
│   │   ├── api/                 # Next.js Route Handlers (REST backend)
│   │   │   ├── clients/         # GET, POST, PUT, DELETE
│   │   │   ├── projects/        # GET, POST, PUT, DELETE
│   │   │   ├── tasks/           # GET, POST, PUT, DELETE
│   │   │   ├── deliverables/    # GET, POST, PUT, DELETE
│   │   │   ├── payments/        # GET, POST, PUT, DELETE
│   │   │   ├── dashboard/       # Aggregated overview statistics
│   │   │   ├── reports/         # Financial & status analytics
│   │   │   └── seed/            # In-app seed API endpoint
│   │   ├── clients/             # Clients directory & client dossier ([id])
│   │   ├── projects/            # Project hub & project detail workspace ([id])
│   │   ├── tasks/               # Dedicated task management & deadlines
│   │   ├── payments/            # Payment transaction log & balance tracking
│   │   ├── reports/             # Analytics, charts, and date filters
│   │   ├── settings/            # Workspace settings & data export
│   │   ├── globals.css          # Tailwind base & theme tokens
│   │   ├── layout.tsx           # Root layout with Sidebar and Top Navbar
│   │   └── page.tsx             # Redirects to /dashboard
│   ├── components/
│   │   ├── clients/             # ClientFormModal
│   │   ├── dashboard/           # StatCard, RevenueChart, StatusDistribution, etc.
│   │   ├── deliverables/        # DeliverableFormModal
│   │   ├── layout/              # Sidebar, Navbar, MainLayout, DbStatusBanner
│   │   ├── payments/            # PaymentFormModal
│   │   ├── projects/            # ProjectFormModal
│   │   ├── tasks/               # TaskFormModal
│   │   └── ui/                  # Button, Card, Badge, Modal, Input, Progress, etc.
│   ├── lib/
│   │   └── utils.ts             # cn, currency formatters, badge variants
│   └── types/
│       └── index.ts             # TypeScript interfaces for models & stats
├── .env.example                 # Example environment variables template
├── .env.local                   # Local environment configuration
├── next.config.mjs              # Next.js configuration
├── package.json                 # Dependencies & scripts
├── tailwind.config.ts           # Tailwind CSS configuration
└── tsconfig.json                # TypeScript compiler configuration
```

---

## 🚀 Getting Started

Follow these steps to run FreelanceFlow locally on your machine.

### 1. Prerequisites

- **Node.js:** v18.17.0 or higher (Node v20+ recommended)
- **MongoDB:** A local MongoDB instance (Community Server) or a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster URI.

### 2. Clone the Repository

```bash
git clone https://github.com/harshitpandya-cg/FreelanceFlow.git
cd FreelanceFlow
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory:

```bash
cp .env.example .env.local
```

Open `.env.local` and specify your MongoDB connection string:

```env
# Local MongoDB instance:
MONGODB_URI=mongodb://localhost:27017/freelanceflow

# OR MongoDB Atlas cloud cluster:
# MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/freelanceflow?retryWrites=true&w=majority

# App Base URL (optional):
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 5. Seed Demo Data (Optional but Recommended)

Populate your database with realistic sample clients, projects, tasks, deliverables, and payments:

```bash
npm run seed
```

*(You can also click **"Load Demo Records"** directly inside the app on the Dashboard or Settings page!)*

### 6. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🏗️ Production Build

To build and verify the application for production:

```bash
npm run build
npm run start
```

---

## ☁️ Deployment on Vercel

FreelanceFlow is optimized for deployment on [Vercel](https://vercel.com):

1. Push your repository to GitHub or GitLab.
2. Sign in to [Vercel](https://vercel.com) and click **"New Project"**.
3. Import your `freelanceflow` repository.
4. Under **Environment Variables**, add:
   - `MONGODB_URI`: Your MongoDB Atlas connection string.
5. Click **"Deploy"**.
6. Once deployed, visit `/settings` in your live app to load demo data or start adding your own clients!

---

## 🛡️ License

This project is licensed under the MIT License — feel free to use it for personal projects, portfolios, and learning.
