const express = require("express");
const cors = require("cors");

// Rutas
const personRoutes = require("./routes/person");
const relationshipRoutes = require("./routes/relationship");
const marriageRoutes = require("./routes/marriage");
const documentRoutes = require("./routes/document");

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Rutas API
app.use("/api/person", personRoutes);
app.use("/api/relationship", relationshipRoutes);
app.use("/api/marriage", marriageRoutes);
app.use("/api/document", documentRoutes);

// Ruta base
app.get("/", (req, res) => {
  res.send("API funcionando 🚀");
});

// Servidor
app.listen(3000, () => {
  console.log("Servidor en http://localhost:3000");
});