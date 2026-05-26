const express = require("express");
const router = express.Router();
const driver = require("../db");
const { v4: uuidv4 } = require("uuid");

router.get("/tree-advanced", async (req, res) => {
  const session = driver.session();

  try {
    const result = await session.run(`
      MATCH (p:Person)
      OPTIONAL MATCH (p)-[:PARTICIPA_EN]->(m:Marriage)
      OPTIONAL MATCH (parent:Person)-[:PADRE_DE|MADRE_DE]->(p)
      RETURN 
        p,
        collect(DISTINCT m) as marriages,
        collect(DISTINCT parent) as parents
    `);

    const nodes = [];
    const links = [];
    const seenPersons = new Set();
    const seenMarriages = new Set();

    result.records.forEach((r) => {
      const person = r.get("p").properties;
      const marriages = r.get("marriages").filter((x) => x !== null);
      const parents = r.get("parents").filter((x) => x !== null);

      if (!seenPersons.has(person.id)) {
        nodes.push({ id: person.id, type: "person", ...person });
        seenPersons.add(person.id);
      }

      marriages.forEach((m) => {
        const marriage = m.properties;
        if (!seenMarriages.has(marriage.id)) {
          nodes.push({ id: marriage.id, type: "marriage", ...marriage });
          seenMarriages.add(marriage.id);
        }
        links.push({
          source: person.id,
          target: marriage.id,
          type: "participa",
        });
      });

      parents.forEach((parent) => {
        links.push({
          source: parent.properties.id,
          target: person.id,
          type: "parent",
        });
      });
    });

    res.json({ nodes, links });
  } catch (err) {
    console.error(err);
    res.status(500).json(err);
  } finally {
    await session.close();
  }
});

router.get("/tree", async (req, res) => {
  const session = driver.session();

  try {
    const result = await session.run(`
      MATCH (p:Person)
      OPTIONAL MATCH (parent:Person)-[:PADRE_DE|MADRE_DE]->(p)
      RETURN p, collect(parent) as parents
    `);

    const persons = result.records.map((r) => {
      const p = r.get("p").properties;
      const parents = r
        .get("parents")
        .filter((x) => x !== null)
        .map((x) => x.properties.id);

      return {
        ...p,
        parents,
      };
    });

    res.json(persons);
  } catch (err) {
    res.status(500).json(err);
  } finally {
    await session.close();
  }
});

router.get("/tree/:id", async (req, res) => {
  const session = driver.session();
  const { id } = req.params;

  try {
    const result = await session.run(
      `
      MATCH (root:Person {id: $id})
      OPTIONAL MATCH path = (root)-[:PADRE_DE|MADRE_DE*]->(descendant)
      WITH collect(path) as paths, root
      RETURN root, paths
      `,
      { id },
    );

    if (result.records.length === 0) {
      return res.status(404).json({ error: "Persona no encontrada" });
    }

    const record = result.records[0];

    const rootNode = record.get("root").properties;
    const paths = record.get("paths");

    const tree = buildTree(rootNode, paths);

    res.json(tree);
  } catch (err) {
    console.error(err);
    res.status(500).json(err);
  } finally {
    await session.close();
  }
});

router.get("/", async (req, res) => {
  const session = driver.session();

  try {
    const result = await session.run("MATCH (p:Person) RETURN p");

    const persons = result.records.map((r) => {
      const node = r.get("p");

      return {
        id: node.properties.id,
        name: node.properties.name,
        birthDate: node.properties.birthDate,
        deathDate: node.properties.deathDate,
        birthPlace: node.properties.birthPlace,
        deathPlace: node.properties.deathPlace,
      };
    });

    res.json(persons);
  } catch (err) {
    res.status(500).json(err);
  } finally {
    await session.close();
  }
});

router.post("/", async (req, res) => {
  const session = driver.session();
  const { name, birthDate, deathDate, birthPlace, deathPlace } = req.body;

  if (!isValidDateInput(birthDate) || !isValidDateInput(deathDate)) {
    return res
      .status(400)
      .json({ error: "Formato de fecha inválido. Use YYYY o YYYY-MM-DD" });
  }

  const id = uuidv4();

  try {
    const result = await session.run(
      `CREATE (p:Person {
        id: $id, name: $name, birthDate: $birthDate, deathDate: $deathDate,
        birthPlace: $birthPlace, deathPlace: $deathPlace
      }) RETURN p`,
      { id, name, birthDate, deathDate, birthPlace, deathPlace },
    );
    res.json(result.records[0].get("p").properties);
  } catch (err) {
    res.status(500).json(err);
  } finally {
    await session.close();
  }
});

router.delete("/:id", async (req, res) => {
  const session = driver.session();

  const { id } = req.params;

  try {
    await session.run(
      `
      MATCH (p:Person {id: $id})
      DETACH DELETE p
      `,
      { id },
    );

    res.json({ message: "Persona eliminada" });
  } catch (err) {
    res.status(500).json(err);
  } finally {
    await session.close();
  }
});

router.patch("/:id", async (req, res) => {
  const session = driver.session();
  const { id } = req.params;
  const { name, birthDate, deathDate, birthPlace, deathPlace } = req.body;

  if (!isValidDateInput(birthDate) || !isValidDateInput(deathDate)) {
    return res
      .status(400)
      .json({ error: "Formato de fecha inválido. Use YYYY o YYYY-MM-DD" });
  }

  try {
    const updates = [];
    const params = { id };

    if (name !== undefined) {
      updates.push("p.name = $name");
      params.name = name;
    }
    if (birthDate !== undefined) {
      updates.push("p.birthDate = $birthDate");
      params.birthDate = birthDate;
    }
    if (deathDate !== undefined) {
      updates.push("p.deathDate = $deathDate");
      params.deathDate = deathDate;
    }
    if (birthPlace !== undefined) {
      updates.push("p.birthPlace = $birthPlace");
      params.birthPlace = birthPlace;
    }
    if (deathPlace !== undefined) {
      updates.push("p.deathPlace = $deathPlace");
      params.deathPlace = deathPlace;
    }

    if (updates.length === 0) {
      return res
        .status(400)
        .json({ error: "No se enviaron campos para actualizar" });
    }

    const query = `MATCH (p:Person {id: $id}) SET ${updates.join(", ")} RETURN p`;
    const result = await session.run(query, params);

    if (result.records.length === 0) {
      return res.status(404).json({ error: "Persona no encontrada" });
    }

    res.json(result.records[0].get("p").properties);
  } catch (err) {
    console.error("Error PATCH /person/:id:", err);
    res.status(500).json(err);
  } finally {
    await session.close();
  }
});

module.exports = router;

function buildTree(root, paths) {
  const nodes = {};

  nodes[root.id] = {
    ...root,
    children: [],
  };

  paths.forEach((path) => {
    if (!path) return;

    const segments = path.segments;

    segments.forEach((seg) => {
      const parent = seg.start.properties;
      const child = seg.end.properties;

      if (!nodes[parent.id]) {
        nodes[parent.id] = { ...parent, children: [] };
      }

      if (!nodes[child.id]) {
        nodes[child.id] = { ...child, children: [] };
      }

      if (!nodes[parent.id].children.find((c) => c.id === child.id)) {
        nodes[parent.id].children.push(nodes[child.id]);
      }
    });
  });

  return nodes[root.id];
}

function isValidDateInput(dateStr) {
  if (!dateStr) return true;
  return /^\d{4}$/.test(dateStr) || /^\d{4}-\d{2}-\d{2}$/.test(dateStr);
}
