# 🌳 Genealogy Tree Application

A modern, full-stack web application for building, managing, and visualizing interactive family trees. Built with **Vue.js**, **Node.js/Express**, and **Neo4j**, it features dynamic graph rendering, relationship mapping, and a clean, responsive interface.

---

## 🛠 Tech Stack

| Layer       | Technology           |
|-------------|----------------------|
| **Frontend** | Vue 3, Vite, D3.js, Dagre, Bootstrap |
| **Backend**  | Node.js, Express, REST API |
| **Database** | Neo4j (Graph Database) |
| **Containerization** | Docker & Docker Compose |

---

## 📂 Project Structure

```text
genealogy-app/
├── frontend/                 # Vue 3 application
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── views/            # Page views (Forms, Tree, etc.)
│   │   ├── stores/           # Pinia state management
│   │   ├── services/         # API client (axios)
│   │   ├── App.vue
│   │   ── main.js
│   └── package.json
├── backend/                  # Node.js / Express API
│   ├── routes/               # API endpoints (person, marriage, relationship)
│   ├── db.js                 # Neo4j driver connection
│   └── package.json
├── docker-compose.yml        # Neo4j container configuration
├── .env.example              # Environment variables template
├── .gitignore
└── README.md
```

---

## ✅ Prerequisites

Make sure you have the following installed on your machine:

- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- [Docker](https://www.docker.com/) & [Docker Compose](https://docs.docker.com/compose/)

---

## 🚀 Installation & Setup

### 1️⃣ Clone the Repository
```bash
git clone https://github.com/your-username/genealogy-app.git
cd genealogy-app
```

### 2️⃣ Configure Environment Variables
```bash
cp .env.example .env
```
Example .env content:
```bash
# Neo4j Connection
NEO4J_URI=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=your_secure_password

# Backend Port
PORT=3000
```

### 3️⃣ Start Neo4j with Docker
```bash
docker-compose up -d
```
### 4️⃣ Install Dependencies
# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install

## ▶️ Running the Project
Open two terminal tabs and run the following commands:
Backend:
```bash
cd backend
docker compose up -d
```
Frontend:
```bash
cd ../frontend
npm run dev
```
## 📘 Usage

### Step 1: Add Data via Forms

1. Open the application in your browser.
2. Navigate to the **📝 Forms** tab.
3. Use the provided forms to add your family data:
   - ➕ **Create Persons** (name, birth/death dates & places)
   - 🔗 **Create Relationships** (select parent → child, specify `PADRE_DE` / `MADRE_DE`)
   - 💍 **Create Marriages** (select two persons, optionally add date/place)
   - 📄 **Attach Documents** (optional metadata)

<p align="center">
  <img src="./screenshots/form-1.png" width="250"/>
  <img src="./screenshots/form-2.png" width="250"/>
  <img src="./screenshots/form-3.png" width="250"/>
</p>

### Step 2: Visualize the Family Tree

1. Navigate to the **🌳 Tree** view.
2. Select a root person from the dropdown menu.
3. The graph will automatically render:
   - 👤 **Person nodes** displaying birth/death details
   - 💍 **Marriage nodes** centered between spouses
   - ➡️ **Directed edges** showing parent-child & marital links
4. Use the **mouse wheel** to zoom and **click & drag** to pan the canvas.

<p align="center">
  <img src="./screenshots/tree.png" width="600"/>
</p>

---

## 🗄️ Database Notes

- The application uses optimized Cypher queries for hierarchical graph traversal.
- All database mutations are handled safely through Express routes.
- **To reset the database** (⚠️ deletes all data):

  ```cypher
  MATCH (n) DETACH DELETE n;