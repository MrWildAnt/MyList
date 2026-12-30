import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { pool } from "./db.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const handle = (route) => async (req, res) => {
  try {
    await route(req, res);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

const badRequest = (res, message) => res.status(400).json({ message });

const notFound = (res, name) =>
  res.status(404).json({ message: `${name} not found` });

const sendRow = (res, result, name) => {
  if (result.rows.length === 0) return notFound(res, name);
  res.json(result.rows[0]);
};

const listExists = async (db, id) => {
  const result = await db.query("SELECT id FROM lists WHERE id = $1", [id]);
  return result.rows.length > 0;
};

app.get("/api/test", handle(async (req, res) => {
  const result = await pool.query("SELECT NOW()");
  res.json({ message: "Database Connected!", time: result.rows[0].now });
}));

app.get("/api/lists", handle(async (req, res) => {
  const result = await pool.query(`
    SELECT
      l.id,
      l.list_name,
      l.description,
      COALESCE(
        json_agg(
          json_build_object(
            'id', i.id,
            'list_id', i.list_id,
            'item_name', i.item_name,
            'image_url', i.image_url,
            'is_completed', i.is_completed
          ) ORDER BY i.id
        ) FILTER (WHERE i.id IS NOT NULL),
        '[]'::json
      ) AS items
    FROM lists l
    LEFT JOIN list_items i ON l.id = i.list_id
    GROUP BY l.id
    ORDER BY l.id
  `);

  res.json(result.rows);
}));

app.post("/api/lists", handle(async (req, res) => {
  const { list_name, description } = req.body;
  if (!list_name?.trim()) return badRequest(res, "List name is required");

  const result = await pool.query(
    "INSERT INTO lists (list_name, description) VALUES ($1, $2) RETURNING *",
    [list_name.trim(), description || ""]
  );

  res.status(201).json({ ...result.rows[0], items: [] });
}));

app.get("/api/lists/:id", handle(async (req, res) => {
  const result = await pool.query("SELECT * FROM lists WHERE id = $1", [
    req.params.id,
  ]);

  sendRow(res, result, "List");
}));

app.put("/api/lists/:id", handle(async (req, res) => {
  const { list_name } = req.body;
  if (!list_name?.trim()) return badRequest(res, "List name is required");

  const result = await pool.query(
    "UPDATE lists SET list_name = $1 WHERE id = $2 RETURNING *",
    [list_name.trim(), req.params.id]
  );

  sendRow(res, result, "List");
}));

app.delete("/api/lists/:id", handle(async (req, res) => {
  const { id } = req.params;
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    if (!(await listExists(client, id))) {
      await client.query("ROLLBACK");
      return notFound(res, "List");
    }

    await client.query("DELETE FROM list_items WHERE list_id = $1", [id]);
    await client.query("DELETE FROM lists WHERE id = $1", [id]);
    await client.query("COMMIT");

    res.json({ message: "List and its items deleted successfully" });
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}));

app.get("/api/lists/:id/items", handle(async (req, res) => {
  const result = await pool.query(
    "SELECT * FROM list_items WHERE list_id = $1 ORDER BY id ASC",
    [req.params.id]
  );

  res.json(result.rows);
}));

app.post("/api/lists/:id/items", handle(async (req, res) => {
  const { id } = req.params;
  const { item_name, image_url } = req.body;

  if (!item_name?.trim()) return badRequest(res, "Item name is required");
  if (!(await listExists(pool, id))) return notFound(res, "List");

  const result = await pool.query(
    `INSERT INTO list_items (list_id, item_name, image_url, is_completed)
     VALUES ($1, $2, $3, FALSE)
     RETURNING *`,
    [id, item_name.trim(), image_url || ""]
  );

  res.status(201).json(result.rows[0]);
}));

app.put("/api/items/:id", handle(async (req, res) => {
  const { item_name } = req.body;
  if (!item_name?.trim()) return badRequest(res, "Item name is required");

  const result = await pool.query(
    "UPDATE list_items SET item_name = $1 WHERE id = $2 RETURNING *",
    [item_name.trim(), req.params.id]
  );

  sendRow(res, result, "Item");
}));

app.delete("/api/items/:id", handle(async (req, res) => {
  const result = await pool.query(
    "DELETE FROM list_items WHERE id = $1 RETURNING *",
    [req.params.id]
  );

  if (result.rows.length === 0) return notFound(res, "Item");

  res.json({ message: "Item deleted successfully" });
}));

app.patch("/api/items/:id/complete", handle(async (req, res) => {
  const { is_completed } = req.body;

  if (typeof is_completed !== "boolean") {
    return badRequest(res, "is_completed must be a boolean");
  }

  const result = await pool.query(
    "UPDATE list_items SET is_completed = $1 WHERE id = $2 RETURNING *",
    [is_completed, req.params.id]
  );

  sendRow(res, result, "Item");
}));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});