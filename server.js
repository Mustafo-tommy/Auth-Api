import "dotenv/config";
import express from "express";
import authRoutes from "./routes/auth.routes.js";
import { connectDB } from "./config/db.js";
import users from "./user.js";
import verificationRoutes from "./routes/verification.routes.js";
import corsRoutes from "./routes/cors.routes.js";
import coursesRoutes from "./routes/courses.routes.js";

const app = express();
const DB_URI = process.env.DB_URI;

if (!DB_URI) {
  console.error("DB_URI not found from .env");
  process.exit(1);
}
app.use(express.json());
app.use("/verification", verificationRoutes);
app.use("/auth", authRoutes);
app.use("/cors", corsRoutes);
app.use("/courses", coursesRoutes);

connectDB(DB_URI);

function getUser(req) {
  const username = req.query.username;
  return users.find((u) => u.username === username);
}

function isAdmin(req, res, next) {
  const user = getUser(req);

  if (!user) {
    return res.status(401).json({ error: "User topilmadi" });
  }

  if (user.role !== "admin") {
    return res.status(403).json({ error: "Sizga ruxsat yo‘q, admin kerak" });
  }

  next();
}

app.get("/public", (req, res) => {
  res.send("Bu public sahifa - hamma kira oladi");
});

app.get("/admin", isAdmin, (req, res) => {
  res.send("Xush kelibsiz admin, maxfiy sahifadasiz");
});

app.listen(3000, () => {
  console.log("http://localhost:3000");
});
