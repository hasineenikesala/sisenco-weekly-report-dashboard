# Sisenco Report Generator & Team Dashboard

An enterprise-grade, full-stack workflow reporting management system designed for Team Members to submit structured weekly achievements and for Managers to track compliance analytics via interactive metrics and an integrated OpenRouter AI Assistant.

---

## 🚀 Enterprise Technology Stack

- Frontend: React.js (compiled via Vite), Tailwind CSS (Fluid Layout Tokens), Recharts API, Lucide Icons.
- Backend: Node.js, Express.js (Controller-Service-Route Architectural Pattern, Centralized Global Error Middleware).
- Database & ORM: MySQL relational schema mapped dynamically via Prisma ORM for compilation-safe type handling.
- AI Integration: OpenRouter API REST Interface utilizing the high-performance google/gemini-2.5-flash model.

---

## 🛠️ Relational Database & Environment Configuration

### 1. Configure Backend Environment
Navigate to the /backend directory and provision a .env deployment file with the following variables:

PORT=5000
DATABASE_URL="mysql://root:password@localhost:3306/sisenco_report_db"
JWT_SECRET="your-secure-jwt-crypto-string"
OPENROUTER_API_KEY="your-openrouter-allocated-api-key"

### 2. Automated Relational Migration (Prisma Sync)
Instead of importing manual SQL schema dumps, compile and map the database layout directly onto your MySQL instance via Prisma:

cd backend
npx prisma db push

### 3. Execution of Database Seed Data
Populate lookup tables with default system Roles (Manager, Team Member), standard baseline Projects, and secure pre-hashed sandbox accounts:

npm run db:seed

---

## 🏃 Launching the Application Suite

Ensure dependencies are installed across both segments before booting up the application instances (npm install).

### 1. Initialize API Backend Server
From the /backend directory, run:

# Production Lifecycle Build
npm start

# Development Live Reload Mode
npm run dev

The localized REST API Gateway will bind and listen on http://localhost:5000.

### 2. Initialize Client Frontend View
Open a decoupled terminal wrapper, target the /frontend context, and run:

cd frontend
npm run dev

The React compilation engine will serve the UI layers on http://localhost:5173.

---

## 🔑 Validated Sandbox Credentials
Following a successful database execution seed, utilize these authenticated cryptographic roles to test user isolation matrices:

- Manager / Admin Account:
  Email: manager@example.com
  Password: password123

- Team Member Account:
  Email: member@example.com
  Password: password123

---

## 💡 System Features Matrix

### Module 1: Third Normal Form (3NF) Database Normalization
- Decoupled Relational Entities: Strictly mapped profiles containing distinct models for roles, users, projects, weekly_reports, and a highly granular 1-to-Many report_tasks listing.
- Referential Consistency: Avoids primitive text arrays by isolating single rows tagged implicitly by an execution task_type (Completed, Planned, Blocker).

#### 📊 Entity Relationship Diagram (ERD)
![Sisenco Database Schema](database-design.png/ER.png)

### Module 2: Authentication & Scoped RBAC Middleware
- User passwords undergo irreversible encryption before database ingress utilizing bcrypt salt-hashing.
- Custom route interceptors (authMiddleware and checkRole(['Manager'])) secure administrative resources, enforcing strict 403 Forbidden compliance errors upon illegal token privilege escalations.

### Module 3: Fixed-Template Reporting Interface (Team Member View)
- Enforces strict layout parameters ensuring team members submit consistent structures for cross-team metric comparison.
- Features intuitive task list rows where fields can be dynamically added or removed as clean arrays before submission payload construction.

### Module 4: Analytics Team Dashboard (Manager View)
- Real-time data aggregation counters tracking total reports submitted, submission compliance rate percentage, and open blocker volumes across the organization.
- Visualizations provided via Recharts: Line charts for team velocity trends, Donut charts for task allocation by project, and Stacked status bars.

### Module 5: Live OpenRouter AI Intelligence Drawer
- Directly queries the stable google/gemini-2.5-flash architecture via custom asynchronous REST HTTP fetch streams to bypass heavy vendor SDK environment overheads and URL generation bugs.
- Enforces strict max_tokens: 1000 payload parameters to ensure flawless operational reliability under free-tier quotas.
- Contextually injects structured weekly JSON states directly to enable instant anomaly audits, workload velocity overviews, and recurring blocker alerts.

---

## 📂 System Project Structure

├── database-design.png/      # Relational ERD Storage Folder
│   └── ER.png                # Entity Relationship Diagram (ERD) Image
├── backend/
│   ├── src/
│   │   ├── controllers/      # Route logic controllers handling requests/responses
│   │   ├── middleware/       # JWT Auth and RBAC Role Check middleware wrappers
│   │   ├── routes/           # Dedicated application API endpoints mapping
│   │   ├── services/         # Core business architecture and database operations
│   │   └── app.js            # Express server configuration entry point
│   ├── prisma/
│   │   ├── schema.prisma     # Relational database layout mapping file
│   │   └── seed.js           # Automated seed generation logic scripts
│   └── .env.example          # Environment initialization template
│
├── frontend/
│   ├── src/
│   │   ├── components/       # Highly reusable functional layout units (Charts, Sidebar)
│   │   ├── pages/            # View managers (Login, Member Dashboard, Manager View)
│   │   ├── context/          # Global application state management (Auth Context)
│   │   └── App.jsx           # Single Page Application core route switchboard