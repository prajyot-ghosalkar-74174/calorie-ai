-- Users (linked to Firebase Auth UID)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  firebase_uid TEXT UNIQUE NOT NULL,
  email TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  age INT,
  gender TEXT,
  height_cm INT,
  weight_kg DECIMAL,
  activity_level TEXT,
  goal TEXT CHECK (goal IN ('LOSE','MAINTAIN','GAIN')),
  daily_calorie_target INT,
  daily_protein_target INT
);

CREATE TABLE foods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  aliases JSONB DEFAULT '[]',
  calories_per_100g DECIMAL,
  protein_per_100g DECIMAL,
  carbs_per_100g DECIMAL,
  fat_per_100g DECIMAL,
  region TEXT
);

CREATE INDEX idx_foods_name ON foods USING gin(to_tsvector('english', name));

CREATE TABLE meals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  meal_type TEXT,
  total_calories INT,
  total_protein INT,
  total_carbs INT,
  total_fat INT,
  raw_voice_text TEXT,
  logged_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE meal_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meal_id UUID REFERENCES meals(id) ON DELETE CASCADE,
  food_name TEXT,
  quantity DECIMAL,
  unit TEXT,
  calories INT,
  protein DECIMAL
);

-- Row-level security
ALTER TABLE meals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own meals" ON meals
  FOR ALL USING (user_id = (SELECT id FROM users WHERE firebase_uid = auth.uid()::text));

-- Seed 10 Indian foods
INSERT INTO foods (name, aliases, calories_per_100g, protein_per_100g) VALUES
('Roti', '["chapati","phulka"]', 297, 11),
('Poha', '["aval","flattened rice"]', 130, 2.5),
('Dal', '["lentil curry"]', 116, 9),
('Paneer Butter Masala', '["paneer makhani"]', 265, 11),
('Chai', '["tea","masala chai"]', 45, 1.5),
('Idli', '["rice cake"]', 39, 2),
('Dosa', '["plain dosa"]', 168, 4),
('Samosa', '["singara"]', 308, 5),
('Biryani', '["chicken biryani"]', 200, 9),
('Curd', '["dahi","yogurt"]', 60, 3.5);
