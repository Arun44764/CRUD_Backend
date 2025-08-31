const express = require("express");
const connected = require("./db");
const cors = require('cors');

const app = express();
let db;

// Server start hone par database se connect ho jao
(async () => {
    db = await connected();
})();

app.use(express.json()); // JSON data parse karne ke liye

// CORS setup karo taaki Angular app connect kar sake
app.use(cors({
    origin: ["http://localhost:4200", "http://localhost:4777"]
}));

// Root route (just testing purpose)
app.get("/", (req, res) =>  {
    res.send("Welcome to the User API. Use /data to interact.");
});

// CREATE: New student add karo
app.post("/data", async (req, resp) => {
    try {
        const { first_name, last_name, email, phone } = req.body;

        const [result] = await db.execute(
            "INSERT INTO user_details(first_name, last_name, email, phone) VALUES (?, ?, ?, ?)",
            [
                first_name || null,
                last_name || null,
                email || null,
                phone || null
            ]
        );

        resp.json({ success: true, insertId: result.insertId });
    } catch (error) {
        console.error("Insert Error:", error.message);
        resp.status(500).json({ error: error.message });
    }
});

// READ: Sabhi students ka data lao
app.get("/data", async (req, resp) => {
    try {
        const [rows] = await db.execute("SELECT * FROM user_details");
        resp.json(rows);
    } catch (error) {
        resp.status(500).json({ error: error.message });
    }
});

// READ: Ek student ka data ID se lao (edit ke liye)
app.get("/data/:id", async (req, resp) => {
    try {
        const id = req.params.id;
        const [rows] = await db.execute("SELECT * FROM user_details WHERE id = ?", [id]);

        if (rows.length === 0) {
            return resp.status(404).json({ error: "Student not found" });
        }

        resp.json(rows[0]);
    } catch (error) {
        resp.status(500).json({ error: error.message });
    }
});

// UPDATE: Student ko ID ke basis par update karo
app.put("/data/:id", async (req, resp) => {
    try {
        const id = req.params.id;
        const { first_name, last_name, email, phone } = req.body;
        const [result] = await db.execute(
            "UPDATE user_details SET first_name=?, last_name=?, email=?, phone=? WHERE id=?",
            [first_name, last_name, email, phone, id]
        );

        if (result.allrow === 0) {
            return resp.status(404).json({ error: "Student not found" });
        }

        resp.json({ success: true, message: "Student updated successfully" });
    } catch (error) {
        resp.status(500).json({ error: error.message });
    }
});

// DELETE: Student ko ID se delete karo
app.delete("/data/:id", async (req, resp) => {
    try {
        const id = req.params.id;
        const [result] = await db.execute("DELETE FROM user_details WHERE id = ?", [id]);
        if (result.allrow === 0) {
            return resp.status(404).json({ error: "Student not found" });
        }
        resp.json({ success: true, message: "Student deleted successfully" });
    } catch (error) {
        resp.status(500).json({ error: error.message });
    }
});

// Server listen karo port 3000 pe
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
