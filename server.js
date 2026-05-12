import "dotenv/config";
import express from "express";
import authRoutes from "./routes/auth.routes.js";
import { connectDB } from "./config/db.js";
import verificationRoutes from "./routes/verification.routes.js";
import coursesRoutes from "./routes/courses.routes.js";
import cors from "cors"; // ✅ напрямую импортируй cors

const app = express();
const DB_URI = process.env.DB_URI;

if (!DB_URI) {
  console.error("DB_URI not found from .env");
  process.exit(1);
}

// ✅ CORS должен быть ПЕРВЫМ, до всего остального
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:3001",
];

app.use(
  cors({
    credentials: true,
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error(`CORS: origin ${origin} not allowed`), false);
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Accept"],
  }),
);

app.use(express.json());

// ✅ Роуты после CORS
app.use("/verification", verificationRoutes);
app.use("/auth", authRoutes);
app.use("/courses", coursesRoutes);

connectDB(DB_URI);

const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
