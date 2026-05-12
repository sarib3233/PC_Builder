CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS components (
  id SERIAL PRIMARY KEY,
  category VARCHAR(30) NOT NULL,
  name VARCHAR(200) NOT NULL,
  brand VARCHAR(100) NOT NULL,
  model VARCHAR(200) NOT NULL,
  specs JSONB NOT NULL DEFAULT '{}',
  price NUMERIC(10,2) NOT NULL,
  image_url VARCHAR(500),
  performance_score INTEGER DEFAULT 0,
  power_draw INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_components_category ON components(category);

CREATE TABLE IF NOT EXISTS builds (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  components JSONB NOT NULL DEFAULT '{}',
  total_price NUMERIC(10,2) DEFAULT 0,
  performance_score INTEGER DEFAULT 0,
  bottleneck_analysis JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_builds_user ON builds(user_id);
