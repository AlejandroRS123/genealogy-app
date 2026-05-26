const express = require("express");
const router = express.Router();
const driver = require("../db");

// Crear relación padre/madre
router.post("/parent", async (req, res) => {
  const session = driver.session();

  const { parentId, childId, type } = req.body;

  if (!["PADRE_DE", "MADRE_DE"].includes(type)) {
    return res.status(400).json({ error: "Tipo inválido" });
  }

  try {
    await session.run(
      `
      MATCH (p:Person {id: $parentId})
      MATCH (c:Person {id: $childId})
      CREATE (p)-[:${type}]->(c)
      `,
      { parentId, childId }
    );

    res.json({ message: "Relación creada" });
  } catch (err) {
    res.status(500).json(err);
  } finally {
    await session.close();
  }
});

module.exports = router;