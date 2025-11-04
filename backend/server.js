import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { Sequelize, DataTypes } from "sequelize";

dotenv.config();
console.log("DATABASE_URL =", process.env.DATABASE_URL);

const app = express();
const PORT = process.env.PORT || 5050;

// Middleware
app.use(cors());
app.use(express.json());

// --- Test Route ---
app.get("/", (req, res) => {
  console.log("GET / hit");
  res.send("Puppy API is running!");
});

// --- Connect to PostgreSQL ---
const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: "postgres",
  logging: false,
  dialectOptions: {
    ssl: { require: true, rejectUnauthorized: false },
  },
});

// --- Define the Puppy model ---
const Puppy = sequelize.define(
  "puppies",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    breed: { type: DataTypes.STRING(100), allowNull: true },
    weight_lbs: { type: DataTypes.DECIMAL(5, 2), allowNull: true },
    arrival_date: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: Sequelize.NOW,
    },
    vaccinated: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  { tableName: "puppies", timestamps: false }
);

// --- Test database connection ---
try {
  await sequelize.authenticate();
  console.log("Connected to PostgreSQL successfully.");
} catch (err) {
  console.error("Database connection failed:", err);
}

// ==========================
//        ROUTES
// ==========================

// --- GET all puppies ---
app.get("/api/puppies", async (req, res) => {
  try {
    const puppies = await Puppy.findAll();
    res.json(puppies);
  } catch (error) {
    console.error("Error fetching puppies:", error);
    res.status(500).json({ error: error.message });
  }
});

// --- GET a single puppy by ID ---
app.get("/api/puppies/:id", async (req, res) => {
  try {
    const puppy = await Puppy.findByPk(req.params.id);
    if (puppy) res.json(puppy);
    else res.status(404).json({ error: "Puppy not found" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- POST: add a new puppy ---
app.post("/api/puppies", async (req, res) => {
  try {
    const newPuppy = await Puppy.create(req.body);
    res.status(201).json(newPuppy);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// --- PUT: update a puppy ---
app.put("/api/puppies/:id", async (req, res) => {
  try {
    const [updated] = await Puppy.update(req.body, {
      where: { id: req.params.id },
    });
    if (updated) {
      const updatedPuppy = await Puppy.findByPk(req.params.id);
      res.json(updatedPuppy);
    } else res.status(404).json({ error: "Puppy not found" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- DELETE: remove a puppy ---
app.delete("/api/puppies/:id", async (req, res) => {
  try {
    const deleted = await Puppy.destroy({ where: { id: req.params.id } });
    if (deleted) res.json({ message: "Puppy deleted" });
    else res.status(404).json({ error: "Puppy not found" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- Start server ---
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
