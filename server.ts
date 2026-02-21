import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import multer from "multer";
import fs from "fs";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure uploads directory exists
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// Multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

const db = new Database("idmancim.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT UNIQUE,
    password TEXT,
    role TEXT DEFAULT 'user',
    weight REAL,
    height REAL,
    age INTEGER,
    health_issues TEXT,
    goals TEXT,
    is_premium INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS otps (
    email TEXT PRIMARY KEY,
    code TEXT,
    password TEXT,
    expires_at DATETIME
  );

  CREATE TABLE IF NOT EXISTS competitions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    description TEXT,
    date DATETIME,
    location TEXT,
    prize TEXT,
    image_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS premium_plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    description TEXT,
    price REAL,
    image_url TEXT,
    file_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS activities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    steps INTEGER DEFAULT 0,
    distance REAL DEFAULT 0,
    calories REAL DEFAULT 0,
    elevation REAL DEFAULT 0,
    date DATE DEFAULT CURRENT_DATE,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS tours (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    location TEXT,
    difficulty TEXT,
    price REAL,
    max_participants INTEGER,
    current_participants INTEGER DEFAULT 0,
    equipment TEXT,
    weather_preview TEXT,
    guide_info TEXT,
    guide_phone TEXT,
    date DATETIME,
    image_url TEXT,
    map_url TEXT
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    tour_id INTEGER,
    status TEXT DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(tour_id) REFERENCES tours(id)
  );

  CREATE TABLE IF NOT EXISTS training_plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    title TEXT,
    description TEXT,
    level TEXT,
    exercises TEXT, -- JSON string
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );
`);

// Migration: Add map_url and guide_phone to tours if they don't exist
try {
  db.exec("ALTER TABLE tours ADD COLUMN map_url TEXT");
} catch (e) {}
try {
  db.exec("ALTER TABLE tours ADD COLUMN guide_phone TEXT");
} catch (e) {}

// Seed some initial tours if empty
const toursCount = db.prepare("SELECT COUNT(*) as count FROM tours").get() as { count: number };
if (toursCount.count === 0) {
  const insertTour = db.prepare(`
    INSERT INTO tours (title, location, difficulty, price, max_participants, equipment, weather_preview, guide_info, date, image_url)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  insertTour.run(
    "Guba Dağ Yürüyüşü", 
    "Guba, Azerbaycan", 
    "Orta", 
    45, 
    20, 
    "Yürüyüş botu, Su kabı, Güneş kremi", 
    "Güneşli, 22°C", 
    "Tuncay Qurbanlı - 10 yıllık deneyim", 
    "2026-03-15 08:00:00",
    "https://picsum.photos/seed/guba/800/600"
  );
  
  insertTour.run(
    "Şahdağ Zirve Tırmanışı", 
    "Gusar, Azerbaycan", 
    "Zor", 
    85, 
    10, 
    "Profesyonel tırmanış ekipmanı, Termal kıyafetler", 
    "Karlı, -5°C", 
    "Elvin Memmedov - Dağcılık Uzmanı", 
    "2026-04-10 06:00:00",
    "https://picsum.photos/seed/shahdag/800/600"
  );

  insertTour.run(
    "Göygöl Doğa Gezisi", 
    "Gence, Azerbaycan", 
    "Kolay", 
    30, 
    30, 
    "Rahat ayakkabı, Kamera", 
    "Parçalı Bulutlu, 18°C", 
    "Leyla Aliyeva - Doğa Rehberi", 
    "2026-03-22 09:00:00",
    "https://picsum.photos/seed/goygol/800/600"
  );
}

// Seed a default user if empty
const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
if (userCount.count === 0) {
  db.prepare("INSERT INTO users (name, email, password, role, weight, height, age, goals) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
    .run("Tuncay Qurbanlı", "tuncay@idmancim.az", "tuncay2007", "admin", 75, 180, 28, "Kilo kaybı ve dayanıklılık");
  db.prepare("INSERT INTO users (name, email, password, role, weight, height, age, goals) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
    .run("İstifadəçi", "user@idmancim.az", "user123", "user", 70, 175, 25, "Sağlam həyat");
} else {
  // Update admin password if it exists
  db.prepare("UPDATE users SET password = ? WHERE email = ? AND role = ?")
    .run("tuncay2007", "tuncay@idmancim.az", "admin");
}

// Seed initial competitions
const compCount = db.prepare("SELECT COUNT(*) as count FROM competitions").get() as { count: number };
if (compCount.count === 0) {
  db.prepare("INSERT INTO competitions (title, description, date, location, prize, image_url) VALUES (?, ?, ?, ?, ?, ?)")
    .run("Bakı Marafonu 2026", "Şəhər mərkəzində böyük qaçış yarışı.", "2026-05-20", "Bakı", "1000 AZN", "https://picsum.photos/seed/marathon/800/600");
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // Serve uploaded files
  app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

  // File Upload Route
  app.post("/api/upload", upload.single("file"), (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: "Fayl yüklənmədi" });
    }
    const fileUrl = `/uploads/${req.file.filename}`;
    res.json({ url: fileUrl });
  });

  // Auth Routes
  app.post("/api/auth/send-otp", (req, res) => {
    const { email, password } = req.body;
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60000).toISOString(); // 10 mins

    db.prepare("INSERT OR REPLACE INTO otps (email, code, password, expires_at) VALUES (?, ?, ?, ?)")
      .run(email, code, password, expiresAt);
    
    console.log(`OTP for ${email}: ${code}`); // In a real app, send this via email
    res.json({ success: true, message: "Təsdiq kodu göndərildi (Konsola baxın)", debugCode: code });
  });

  app.post("/api/auth/verify-otp", (req, res) => {
    const { email, code } = req.body;
    const otpRecord = db.prepare("SELECT * FROM otps WHERE email = ? AND code = ?").get(email, code) as any;

    if (!otpRecord) {
      return res.status(400).json({ error: "Yanlış təsdiq kodu" });
    }

    if (new Date(otpRecord.expires_at) < new Date()) {
      return res.status(400).json({ error: "Təsdiq kodunun vaxtı bitib" });
    }

    // Check if user exists
    let user = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as any;
    if (!user) {
      // Create new user
      const name = email.split('@')[0];
      db.prepare("INSERT INTO users (name, email, password) VALUES (?, ?, ?)")
        .run(name, email, otpRecord.password);
      user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
    } else {
      // Update password if it changed? Or just log in.
      db.prepare("UPDATE users SET password = ? WHERE id = ?").run(otpRecord.password, user.id);
      user.password = otpRecord.password;
    }

    // Clear OTP
    db.prepare("DELETE FROM otps WHERE email = ?").run(email);

    res.json(user);
  });

  app.post("/api/login", (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ? AND password = ?").get(email, password);
    if (user) {
      res.json(user);
    } else {
      res.status(401).json({ error: "Email və ya şifrə yanlışdır" });
    }
  });

  app.get("/api/user/:id", (req, res) => {
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
    res.json(user);
  });

  app.post("/api/user/:id/health", (req, res) => {
    const { weight, height, age, health_issues, goals } = req.body;
    db.prepare("UPDATE users SET weight = ?, height = ?, age = ?, health_issues = ?, goals = ? WHERE id = ?")
      .run(weight, height, age, health_issues, goals, req.params.id);
    res.json({ success: true });
  });

  app.get("/api/activities/:userId", (req, res) => {
    const activities = db.prepare("SELECT * FROM activities WHERE user_id = ? ORDER BY date DESC LIMIT 7").all(req.params.userId);
    res.json(activities);
  });

  app.post("/api/activities", (req, res) => {
    const { userId, steps, distance, calories, elevation } = req.body;
    const today = new Date().toISOString().split('T')[0];
    
    const existing = db.prepare("SELECT id FROM activities WHERE user_id = ? AND date = ?").get(userId, today) as { id: number } | undefined;
    
    if (existing) {
      db.prepare("UPDATE activities SET steps = steps + ?, distance = distance + ?, calories = calories + ?, elevation = elevation + ? WHERE id = ?")
        .run(steps, distance, calories, elevation, existing.id);
    } else {
      db.prepare("INSERT INTO activities (user_id, steps, distance, calories, elevation, date) VALUES (?, ?, ?, ?, ?, ?)")
        .run(userId, steps, distance, calories, elevation, today);
    }
    res.json({ success: true });
  });

  app.get("/api/tours", (req, res) => {
    const tours = db.prepare("SELECT * FROM tours ORDER BY date ASC").all();
    res.json(tours);
  });

  app.post("/api/admin/tours", (req, res) => {
    const { title, location, difficulty, price, max_participants, equipment, weather_preview, guide_info, guide_phone, date, image_url, map_url } = req.body;
    db.prepare(`
      INSERT INTO tours (title, location, difficulty, price, max_participants, equipment, weather_preview, guide_info, guide_phone, date, image_url, map_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(title, location, difficulty, price, max_participants, equipment, weather_preview, guide_info, guide_phone, date, image_url, map_url);
    res.json({ success: true });
  });

  app.post("/api/admin/tours/:id", (req, res) => {
    const { title, location, difficulty, price, max_participants, equipment, weather_preview, guide_info, guide_phone, date, image_url, map_url } = req.body;
    db.prepare(`
      UPDATE tours 
      SET title = ?, location = ?, difficulty = ?, price = ?, max_participants = ?, 
          equipment = ?, weather_preview = ?, guide_info = ?, guide_phone = ?, date = ?, image_url = ?, map_url = ?
      WHERE id = ?
    `).run(title, location, difficulty, price, max_participants, equipment, weather_preview, guide_info, guide_phone, date, image_url, map_url, req.params.id);
    res.json({ success: true });
  });

  app.get("/api/competitions", (req, res) => {
    const comps = db.prepare("SELECT * FROM competitions ORDER BY date ASC").all();
    res.json(comps);
  });

  app.post("/api/admin/competitions", (req, res) => {
    const { title, description, date, location, prize, image_url } = req.body;
    db.prepare(`
      INSERT INTO competitions (title, description, date, location, prize, image_url)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(title, description, date, location, prize, image_url);
    res.json({ success: true });
  });

  app.get("/api/premium-plans", (req, res) => {
    const plans = db.prepare("SELECT * FROM premium_plans ORDER BY created_at DESC").all();
    res.json(plans);
  });

  app.post("/api/admin/premium-plans", (req, res) => {
    const { title, description, price, image_url, file_url } = req.body;
    db.prepare(`
      INSERT INTO premium_plans (title, description, price, image_url, file_url)
      VALUES (?, ?, ?, ?, ?)
    `).run(title, description, price, image_url, file_url);
    res.json({ success: true });
  });

  app.delete("/api/admin/tours/:id", (req, res) => {
    db.prepare("DELETE FROM tours WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/admin/competitions/:id", (req, res) => {
    db.prepare("DELETE FROM competitions WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/admin/premium-plans/:id", (req, res) => {
    db.prepare("DELETE FROM premium_plans WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.post("/api/bookings", (req, res) => {
    const { userId, tour_id } = req.body;
    db.prepare("INSERT INTO bookings (user_id, tour_id) VALUES (?, ?)").run(userId, tour_id);
    db.prepare("UPDATE tours SET current_participants = current_participants + 1 WHERE id = ?").run(tour_id);
    res.json({ success: true });
  });

  app.get("/api/bookings/:userId", (req, res) => {
    const bookings = db.prepare("SELECT tour_id FROM bookings WHERE user_id = ?").all(req.params.userId);
    res.json(bookings);
  });

  app.get("/api/leaderboard", (req, res) => {
    const leaderboard = db.prepare(`
      SELECT u.name, SUM(a.distance) as total_distance, SUM(a.calories) as total_calories
      FROM users u
      JOIN activities a ON u.id = a.user_id
      GROUP BY u.id
      ORDER BY total_distance DESC
      LIMIT 10
    `).all();
    res.json(leaderboard);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
