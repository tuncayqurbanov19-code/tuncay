import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import multer from "multer";
import fs from "fs";
import admin from "firebase-admin";

dotenv.config();

// Initialize Firebase Admin if credentials are provided
let firestore: admin.firestore.Firestore | null = null;
if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      }),
    });
    firestore = admin.firestore();
    console.log("Firebase initialized successfully");
  } catch (error) {
    console.error("Firebase initialization failed:", error);
  }
}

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

  CREATE TABLE IF NOT EXISTS promo_codes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE,
    discount_percent INTEGER,
    expiry_date DATE
  );

  CREATE TABLE IF NOT EXISTS campaigns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    description TEXT,
    discount_percent INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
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
  app.post("/api/auth/send-otp", async (req, res) => {
    const { email, password } = req.body;
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60000).toISOString(); // 10 mins

    if (firestore) {
      await firestore.collection("otps").doc(email).set({ code, password, expires_at: expiresAt });
    } else {
      db.prepare("INSERT OR REPLACE INTO otps (email, code, password, expires_at) VALUES (?, ?, ?, ?)")
        .run(email, code, password, expiresAt);
    }
    
    console.log(`OTP for ${email}: ${code}`);
    res.json({ success: true, message: "Təsdiq kodu göndərildi (Konsola baxın)", debugCode: code });
  });

  app.post("/api/auth/verify-otp", async (req, res) => {
    const { email, code } = req.body;
    let otpRecord: any;

    if (firestore) {
      const doc = await firestore.collection("otps").doc(email).get();
      otpRecord = doc.exists ? doc.data() : null;
    } else {
      otpRecord = db.prepare("SELECT * FROM otps WHERE email = ? AND code = ?").get(email, code);
    }

    if (!otpRecord || otpRecord.code !== code) {
      return res.status(400).json({ error: "Yanlış təsdiq kodu" });
    }

    if (new Date(otpRecord.expires_at) < new Date()) {
      return res.status(400).json({ error: "Təsdiq kodunun vaxtı bitib" });
    }

    let user: any;
    if (firestore) {
      const userQuery = await firestore.collection("users").where("email", "==", email).get();
      if (userQuery.empty) {
        const name = email.split('@')[0];
        const newUser = { name, email, password: otpRecord.password, role: 'user', created_at: new Date().toISOString() };
        const docRef = await firestore.collection("users").add(newUser);
        user = { id: docRef.id, ...newUser };
      } else {
        const userDoc = userQuery.docs[0];
        await userDoc.ref.update({ password: otpRecord.password });
        user = { id: userDoc.id, ...userDoc.data() };
      }
      await firestore.collection("otps").doc(email).delete();
    } else {
      user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
      if (!user) {
        const name = email.split('@')[0];
        db.prepare("INSERT INTO users (name, email, password) VALUES (?, ?, ?)")
          .run(name, email, otpRecord.password);
        user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
      } else {
        db.prepare("UPDATE users SET password = ? WHERE id = ?").run(otpRecord.password, user.id);
        user.password = otpRecord.password;
      }
      db.prepare("DELETE FROM otps WHERE email = ?").run(email);
    }

    res.json(user);
  });

  app.post("/api/login", async (req, res) => {
    const { email, password } = req.body;
    let user: any;

    if (firestore) {
      const userQuery = await firestore.collection("users").where("email", "==", email).where("password", "==", password).get();
      if (!userQuery.empty) {
        const userDoc = userQuery.docs[0];
        user = { id: userDoc.id, ...userDoc.data() };
      }
    } else {
      user = db.prepare("SELECT * FROM users WHERE email = ? AND password = ?").get(email, password);
    }

    if (user) {
      res.json(user);
    } else {
      res.status(401).json({ error: "Email və ya şifrə yanlışdır" });
    }
  });

  app.get("/api/user/:id", async (req, res) => {
    let user: any;
    if (firestore) {
      const doc = await firestore.collection("users").doc(req.params.id).get();
      user = doc.exists ? { id: doc.id, ...doc.data() } : null;
    } else {
      user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
    }
    res.json(user);
  });

  app.post("/api/user/:id/health", async (req, res) => {
    const { weight, height, age, health_issues, goals } = req.body;
    if (firestore) {
      await firestore.collection("users").doc(req.params.id).update({ weight, height, age, health_issues, goals });
    } else {
      db.prepare("UPDATE users SET weight = ?, height = ?, age = ?, health_issues = ?, goals = ? WHERE id = ?")
        .run(weight, height, age, health_issues, goals, req.params.id);
    }
    res.json({ success: true });
  });

  app.get("/api/activities/:userId", async (req, res) => {
    let activities: any[];
    if (firestore) {
      const snapshot = await firestore.collection("activities")
        .where("user_id", "==", req.params.userId)
        .orderBy("date", "desc")
        .limit(7)
        .get();
      activities = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } else {
      activities = db.prepare("SELECT * FROM activities WHERE user_id = ? ORDER BY date DESC LIMIT 7").all(req.params.userId);
    }
    res.json(activities);
  });

  app.post("/api/activities", async (req, res) => {
    const { userId, steps, distance, calories, elevation } = req.body;
    const today = new Date().toISOString().split('T')[0];
    
    if (firestore) {
      const query = await firestore.collection("activities")
        .where("user_id", "==", userId)
        .where("date", "==", today)
        .get();
      
      if (!query.empty) {
        const doc = query.docs[0];
        const data = doc.data();
        await doc.ref.update({
          steps: (data.steps || 0) + steps,
          distance: (data.distance || 0) + distance,
          calories: (data.calories || 0) + calories,
          elevation: (data.elevation || 0) + elevation
        });
      } else {
        await firestore.collection("activities").add({
          user_id: userId,
          steps,
          distance,
          calories,
          elevation,
          date: today
        });
      }
    } else {
      const existing = db.prepare("SELECT id FROM activities WHERE user_id = ? AND date = ?").get(userId, today) as { id: number } | undefined;
      if (existing) {
        db.prepare("UPDATE activities SET steps = steps + ?, distance = distance + ?, calories = calories + ?, elevation = elevation + ? WHERE id = ?")
          .run(steps, distance, calories, elevation, existing.id);
      } else {
        db.prepare("INSERT INTO activities (user_id, steps, distance, calories, elevation, date) VALUES (?, ?, ?, ?, ?, ?)")
          .run(userId, steps, distance, calories, elevation, today);
      }
    }
    res.json({ success: true });
  });

  app.get("/api/tours", async (req, res) => {
    let tours: any[];
    if (firestore) {
      const snapshot = await firestore.collection("tours").orderBy("date", "asc").get();
      tours = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } else {
      tours = db.prepare("SELECT * FROM tours ORDER BY date ASC").all();
    }
    res.json(tours);
  });

  app.post("/api/admin/tours", async (req, res) => {
    const data = req.body;
    if (firestore) {
      await firestore.collection("tours").add(data);
    } else {
      const { title, location, difficulty, price, max_participants, equipment, weather_preview, guide_info, guide_phone, date, image_url, map_url } = data;
      db.prepare(`
        INSERT INTO tours (title, location, difficulty, price, max_participants, equipment, weather_preview, guide_info, guide_phone, date, image_url, map_url)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(title, location, difficulty, price, max_participants, equipment, weather_preview, guide_info, guide_phone, date, image_url, map_url);
    }
    res.json({ success: true });
  });

  app.post("/api/admin/tours/:id", async (req, res) => {
    const data = req.body;
    if (firestore) {
      await firestore.collection("tours").doc(req.params.id).update(data);
    } else {
      const { title, location, difficulty, price, max_participants, equipment, weather_preview, guide_info, guide_phone, date, image_url, map_url } = data;
      db.prepare(`
        UPDATE tours 
        SET title = ?, location = ?, difficulty = ?, price = ?, max_participants = ?, 
            equipment = ?, weather_preview = ?, guide_info = ?, guide_phone = ?, date = ?, image_url = ?, map_url = ?
        WHERE id = ?
      `).run(title, location, difficulty, price, max_participants, equipment, weather_preview, guide_info, guide_phone, date, image_url, map_url, req.params.id);
    }
    res.json({ success: true });
  });

  app.get("/api/competitions", async (req, res) => {
    let comps: any[];
    if (firestore) {
      const snapshot = await firestore.collection("competitions").orderBy("date", "asc").get();
      comps = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } else {
      comps = db.prepare("SELECT * FROM competitions ORDER BY date ASC").all();
    }
    res.json(comps);
  });

  app.post("/api/admin/competitions", async (req, res) => {
    const data = req.body;
    if (firestore) {
      await firestore.collection("competitions").add(data);
    } else {
      const { title, description, date, location, prize, image_url } = data;
      db.prepare(`
        INSERT INTO competitions (title, description, date, location, prize, image_url)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(title, description, date, location, prize, image_url);
    }
    res.json({ success: true });
  });

  app.get("/api/premium-plans", async (req, res) => {
    let plans: any[];
    if (firestore) {
      const snapshot = await firestore.collection("premium_plans").orderBy("created_at", "desc").get();
      plans = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } else {
      plans = db.prepare("SELECT * FROM premium_plans ORDER BY created_at DESC").all();
    }
    res.json(plans);
  });

  app.post("/api/admin/premium-plans", async (req, res) => {
    const data = req.body;
    if (firestore) {
      await firestore.collection("premium_plans").add({ ...data, created_at: new Date().toISOString() });
    } else {
      const { title, description, price, image_url, file_url } = data;
      db.prepare(`
        INSERT INTO premium_plans (title, description, price, image_url, file_url)
        VALUES (?, ?, ?, ?, ?)
      `).run(title, description, price, image_url, file_url);
    }
    res.json({ success: true });
  });

  app.delete("/api/admin/tours/:id", async (req, res) => {
    if (firestore) {
      await firestore.collection("tours").doc(req.params.id).delete();
    } else {
      db.prepare("DELETE FROM tours WHERE id = ?").run(req.params.id);
    }
    res.json({ success: true });
  });

  app.delete("/api/admin/competitions/:id", async (req, res) => {
    if (firestore) {
      await firestore.collection("competitions").doc(req.params.id).delete();
    } else {
      db.prepare("DELETE FROM competitions WHERE id = ?").run(req.params.id);
    }
    res.json({ success: true });
  });

  app.delete("/api/admin/premium-plans/:id", async (req, res) => {
    if (firestore) {
      await firestore.collection("premium_plans").doc(req.params.id).delete();
    } else {
      db.prepare("DELETE FROM premium_plans WHERE id = ?").run(req.params.id);
    }
    res.json({ success: true });
  });

  app.post("/api/bookings", async (req, res) => {
    const { userId, tour_id } = req.body;
    if (firestore) {
      await firestore.collection("bookings").add({ user_id: userId, tour_id, status: 'pending', created_at: new Date().toISOString() });
      const tourRef = firestore.collection("tours").doc(tour_id);
      const tourDoc = await tourRef.get();
      if (tourDoc.exists) {
        await tourRef.update({ current_participants: (tourDoc.data()?.current_participants || 0) + 1 });
      }
    } else {
      db.prepare("INSERT INTO bookings (user_id, tour_id) VALUES (?, ?)").run(userId, tour_id);
      db.prepare("UPDATE tours SET current_participants = current_participants + 1 WHERE id = ?").run(tour_id);
    }
    res.json({ success: true });
  });

  app.get("/api/bookings/:userId", async (req, res) => {
    let bookings: any[];
    if (firestore) {
      const snapshot = await firestore.collection("bookings").where("user_id", "==", req.params.userId).get();
      const tourIds = snapshot.docs.map(doc => doc.data().tour_id);
      if (tourIds.length === 0) return res.json([]);
      
      const toursSnapshot = await firestore.collection("tours").get();
      bookings = toursSnapshot.docs
        .filter(doc => tourIds.includes(doc.id))
        .map(doc => ({ id: doc.id, ...doc.data() }));
    } else {
      bookings = db.prepare(`
        SELECT t.* FROM tours t
        JOIN bookings b ON t.id = b.tour_id
        WHERE b.user_id = ?
      `).all(req.params.userId);
    }
    res.json(bookings);
  });

  // Training Plans
  app.get("/api/training-plans/:userId", async (req, res) => {
    if (firestore) {
      const snapshot = await firestore.collection("training_plans").where("user_id", "==", req.params.userId).get();
      res.json(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } else {
      const plans = db.prepare("SELECT * FROM training_plans WHERE user_id = ?").all(req.params.userId);
      res.json(plans.map((p: any) => ({ ...p, exercises: JSON.parse(p.exercises) })));
    }
  });

  app.post("/api/training-plans", async (req, res) => {
    const { userId, title, description, level, exercises } = req.body;
    if (firestore) {
      await firestore.collection("training_plans").add({ user_id: userId, title, description, level, exercises, created_at: new Date().toISOString() });
    } else {
      db.prepare("INSERT INTO training_plans (user_id, title, description, level, exercises) VALUES (?, ?, ?, ?, ?)")
        .run(userId, title, description, level, JSON.stringify(exercises));
    }
    res.json({ success: true });
  });

  app.get("/api/leaderboard", async (req, res) => {
    if (firestore) {
      try {
        const usersSnapshot = await firestore.collection("users").get();
        const activitiesSnapshot = await firestore.collection("activities").get();
        
        const leaderboard = usersSnapshot.docs.map(userDoc => {
          const userData = userDoc.data();
          const userActivities = activitiesSnapshot.docs.filter(a => a.data().user_id === userDoc.id);
          const total_distance = userActivities.reduce((sum, a) => sum + (a.data().distance || 0), 0);
          const total_calories = userActivities.reduce((sum, a) => sum + (a.data().calories || 0), 0);
          return { name: userData.name, total_distance, total_calories };
        }).sort((a, b) => b.total_distance - a.total_distance).slice(0, 10);
        
        res.json(leaderboard);
      } catch (error) {
        res.status(500).json({ error: "Leaderboard fetch failed" });
      }
    } else {
      const leaderboard = db.prepare(`
        SELECT u.name, SUM(a.distance) as total_distance, SUM(a.calories) as total_calories
        FROM users u
        JOIN activities a ON u.id = a.user_id
        GROUP BY u.id
        ORDER BY total_distance DESC
        LIMIT 10
      `).all();
      res.json(leaderboard);
    }
  });

  // Admin User Management
  app.get("/api/admin/users", async (req, res) => {
    if (firestore) {
      const snapshot = await firestore.collection("users").get();
      res.json(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } else {
      res.json(db.prepare("SELECT * FROM users").all());
    }
  });

  app.post("/api/admin/users/:id", async (req, res) => {
    const { name, email, role, is_premium } = req.body;
    if (firestore) {
      await firestore.collection("users").doc(req.params.id).update({ name, email, role, is_premium });
    } else {
      db.prepare("UPDATE users SET name = ?, email = ?, role = ?, is_premium = ? WHERE id = ?")
        .run(name, email, role, is_premium, req.params.id);
    }
    res.json({ success: true });
  });

  app.delete("/api/admin/users/:id", async (req, res) => {
    if (firestore) {
      await firestore.collection("users").doc(req.params.id).delete();
    } else {
      db.prepare("DELETE FROM users WHERE id = ?").run(req.params.id);
    }
    res.json({ success: true });
  });

  // Promo Codes
  app.get("/api/admin/promo-codes", async (req, res) => {
    if (firestore) {
      const snapshot = await firestore.collection("promo_codes").get();
      res.json(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } else {
      res.json(db.prepare("SELECT * FROM promo_codes").all());
    }
  });

  app.post("/api/admin/promo-codes", async (req, res) => {
    const { code, discount_percent, expiry_date } = req.body;
    if (firestore) {
      await firestore.collection("promo_codes").add({ code, discount_percent, expiry_date });
    } else {
      db.prepare("INSERT INTO promo_codes (code, discount_percent, expiry_date) VALUES (?, ?, ?)")
        .run(code, discount_percent, expiry_date);
    }
    res.json({ success: true });
  });

  app.delete("/api/admin/promo-codes/:id", async (req, res) => {
    if (firestore) {
      await firestore.collection("promo_codes").doc(req.params.id).delete();
    } else {
      db.prepare("DELETE FROM promo_codes WHERE id = ?").run(req.params.id);
    }
    res.json({ success: true });
  });

  // Campaigns
  app.get("/api/admin/campaigns", async (req, res) => {
    if (firestore) {
      const snapshot = await firestore.collection("campaigns").get();
      res.json(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } else {
      res.json(db.prepare("SELECT * FROM campaigns").all());
    }
  });

  app.post("/api/admin/campaigns", async (req, res) => {
    const { title, description, discount_percent } = req.body;
    if (firestore) {
      await firestore.collection("campaigns").add({ title, description, discount_percent, created_at: new Date().toISOString() });
    } else {
      db.prepare("INSERT INTO campaigns (title, description, discount_percent) VALUES (?, ?, ?)")
        .run(title, description, discount_percent);
    }
    res.json({ success: true });
  });

  app.delete("/api/admin/campaigns/:id", async (req, res) => {
    if (firestore) {
      await firestore.collection("campaigns").doc(req.params.id).delete();
    } else {
      db.prepare("DELETE FROM campaigns WHERE id = ?").run(req.params.id);
    }
    res.json({ success: true });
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
