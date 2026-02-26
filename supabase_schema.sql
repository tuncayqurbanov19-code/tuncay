-- Users Table
CREATE TABLE IF NOT EXISTS users (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  name TEXT,
  email TEXT UNIQUE,
  password TEXT,
  role TEXT DEFAULT 'user',
  weight FLOAT8,
  height FLOAT8,
  age INTEGER,
  health_issues TEXT,
  goals TEXT,
  is_premium INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- OTPs Table
CREATE TABLE IF NOT EXISTS otps (
  email TEXT PRIMARY KEY,
  code TEXT,
  password TEXT,
  expires_at TIMESTAMPTZ
);

-- Competitions Table
CREATE TABLE IF NOT EXISTS competitions (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  title TEXT,
  description TEXT,
  date TIMESTAMPTZ,
  location TEXT,
  prize TEXT,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Premium Plans Table
CREATE TABLE IF NOT EXISTS premium_plans (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  title TEXT,
  description TEXT,
  price FLOAT8,
  image_url TEXT,
  file_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Activities Table
CREATE TABLE IF NOT EXISTS activities (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  user_id BIGINT REFERENCES users(id),
  steps INTEGER DEFAULT 0,
  distance FLOAT8 DEFAULT 0,
  calories FLOAT8 DEFAULT 0,
  elevation FLOAT8 DEFAULT 0,
  date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tours Table
CREATE TABLE IF NOT EXISTS tours (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  title TEXT,
  location TEXT,
  difficulty TEXT,
  price FLOAT8,
  max_participants INTEGER,
  current_participants INTEGER DEFAULT 0,
  equipment TEXT,
  weather_preview TEXT,
  guide_info TEXT,
  guide_phone TEXT,
  date TIMESTAMPTZ,
  image_url TEXT,
  map_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Bookings Table
CREATE TABLE IF NOT EXISTS bookings (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  user_id BIGINT REFERENCES users(id),
  tour_id BIGINT REFERENCES tours(id),
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Training Plans Table
CREATE TABLE IF NOT EXISTS training_plans (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  user_id BIGINT REFERENCES users(id),
  title TEXT,
  level TEXT,
  exercises TEXT, -- JSON string
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Campaigns Table
CREATE TABLE IF NOT EXISTS campaigns (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  title TEXT,
  description TEXT,
  discount_percent INTEGER,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Community Posts Table
CREATE TABLE IF NOT EXISTS community_posts (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  user_id BIGINT REFERENCES users(id),
  content TEXT,
  image_url TEXT,
  likes INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
