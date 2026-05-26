const express = require("express");
const router = express.Router();
const driver = require("../db");
const { v4: uuidv4 } = require("uuid");

// Crear matrimonio
router.post("/", async (req, res) => {
  const session = driver.session();

  const { person1Id, person2Id, date, place } = req.body;
  const id = uuidv4();

  try {
    await session.run(
      `
      MATCH (p1:Person {id: $person1Id})
      MATCH (p2:Person {id: $person2Id})

      CREATE (m:Marriage {
        id: $id,
        date: $date,
        place: $place
      })

      CREATE (p1)-[:PARTICIPA_EN]->(m)
      CREATE (p2)-[:PARTICIPA_EN]->(m)
      `,
      { id, person1Id, person2Id, date, place },
    );

    res.json({ id, message: "Matrimonio creado" });
  } catch (err) {
    res.status(500).json(err);
  } finally {
    await session.close();
  }
});

module.exports = router;
