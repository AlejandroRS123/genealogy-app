const express = require("express");
const router = express.Router();
const driver = require("../db");
const { v4: uuidv4 } = require("uuid");


// 🆕 Crear documento
router.post("/", async (req, res) => {
  const session = driver.session();

  const { type, filePath, description } = req.body;
  const id = uuidv4();

  try {
    await session.run(
      `
      CREATE (d:Document {
        id: $id,
        type: $type,
        filePath: $filePath,
        description: $description
      })
      `,
      { id, type, filePath, description }
    );

    res.json({ id });
  } catch (err) {
    res.status(500).json(err);
  } finally {
    await session.close();
  }
});


// 🔗 Documento → Persona
router.post("/link/person", async (req, res) => {
  const session = driver.session();

  const { personId, documentId } = req.body;

  try {
    await session.run(
      `
      MATCH (p:Person {id: $personId})
      MATCH (d:Document {id: $documentId})
      CREATE (p)-[:TIENE_DOCUMENTO]->(d)
      `,
      { personId, documentId }
    );

    res.json({ message: "Documento asociado a persona" });
  } catch (err) {
    res.status(500).json(err);
  } finally {
    await session.close();
  }
});


// 🔗 Documento → Matrimonio
router.post("/link/marriage", async (req, res) => {
  const session = driver.session();

  const { marriageId, documentId } = req.body;

  try {
    await session.run(
      `
      MATCH (m:Marriage {id: $marriageId})
      MATCH (d:Document {id: $documentId})
      CREATE (m)-[:TIENE_DOCUMENTO]->(d)
      `,
      { marriageId, documentId }
    );

    res.json({ message: "Documento asociado a matrimonio" });
  } catch (err) {
    res.status(500).json(err);
  } finally {
    await session.close();
  }
});

module.exports = router;