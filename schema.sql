-- =====================================================
-- MARKETING GENERATOR DATABASE SCHEMA (SUPABASE)
-- =====================================================

-- Create users table for authentication
CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(100),
  role VARCHAR(50) DEFAULT 'user',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for users
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Seed default user (password: Marketing123@bc)
-- To create the user, run this SQL after generating proper bcrypt hash:
-- UPDATE users SET password_hash = '$2b$10$YOUR_HASH_HERE' WHERE email = 'marketing@agenpintar.com';
INSERT INTO users (email, password_hash, name, role) VALUES
  ('marketing@agenpintar.com', '$2b$10$K8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8', 'Marketing Admin', 'admin')
ON CONFLICT (email) DO NOTHING;

-- Create brands table (Master brand management)
CREATE TABLE IF NOT EXISTS brands (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  logo_url TEXT,
  primary_color VARCHAR(20) DEFAULT '#1a3a70',
  description TEXT,
  usp TEXT,
  industry VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for brands
CREATE INDEX IF NOT EXISTS idx_brands_slug ON brands(slug);

-- Seed existing brands
INSERT INTO brands (name, slug, logo_url, primary_color, description, usp) VALUES
  ('PropertyKlik', 'propertyklik', '', '#1a3a70', 'Auto listing ke Meta Ads, generate leads otomatis', 'Listing kamu langsung masuk ke Meta Ads & generate leads otomatis tanpa ribet'),
  ('AgenPintar', 'agenpintar', '', '#2E7D32', 'AI-powered content generation & social media management', 'Konten viral dalam hitungan menit, closing rate meningkat drastis'),
  ('Qonex', 'qonex', '', '#D32F2F', 'Cryptocurrency trading platform', 'Trading smarter dengan AI insights, profit maksimal risiko terkontrol')
ON CONFLICT (name) DO NOTHING;

-- Create trigger for brands updated_at
CREATE TRIGGER update_brands_updated_at BEFORE UPDATE ON brands
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create content_history table
CREATE TABLE IF NOT EXISTS content_history (
  id BIGSERIAL PRIMARY KEY,
  brand VARCHAR(50) NOT NULL,
  platform VARCHAR(50) NOT NULL,
  post_type VARCHAR(50),
  target_audience TEXT,
  usp TEXT,
  content_json JSONB NOT NULL,
  prompt TEXT,
  status VARCHAR(20) DEFAULT 'completed',
  tags TEXT[] DEFAULT '{}',
  performance_metrics JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_content_brand ON content_history(brand);
CREATE INDEX IF NOT EXISTS idx_content_platform ON content_history(platform);
CREATE INDEX IF NOT EXISTS idx_content_created_at ON content_history(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_content_status ON content_history(status);

-- Create content_tags table for better organization
CREATE TABLE IF NOT EXISTS content_tags (
  id BIGSERIAL PRIMARY KEY,
  content_id BIGINT REFERENCES content_history(id) ON DELETE CASCADE,
  tag VARCHAR(100) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create hook_library table for viral hook tracking
CREATE TABLE IF NOT EXISTS hook_library (
  id BIGSERIAL PRIMARY KEY,
  hook_text TEXT NOT NULL,
  category VARCHAR(50) NOT NULL, -- FOMO, Pain, Curiosity, Authority, Urgency
  industry VARCHAR(50), -- real-estate, saas, crypto, etc
  performance_score DECIMAL(3,2) DEFAULT 0.5,
  usage_count INTEGER DEFAULT 0,
  effectiveness_rating DECIMAL(3,2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create performance_analytics table
CREATE TABLE IF NOT EXISTS performance_analytics (
  id BIGSERIAL PRIMARY KEY,
  content_id BIGINT REFERENCES content_history(id) ON DELETE CASCADE,
  metric_type VARCHAR(50), -- ctr, conversion, engagement, etc
  metric_value DECIMAL(5,3),
  recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create user preferences table
CREATE TABLE IF NOT EXISTS user_preferences (
  id BIGSERIAL PRIMARY KEY,
  user_id VARCHAR(100) UNIQUE,
  favorite_platform VARCHAR(50),
  favorite_brand VARCHAR(50),
  preferred_hook_style VARCHAR(50),
  auto_save BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS (Row Level Security)
ALTER TABLE content_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE hook_library ENABLE ROW LEVEL SECURITY;
ALTER TABLE performance_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

-- Create RLS policies (public read, authenticated write)
CREATE POLICY "content_history_select" ON content_history
  FOR SELECT USING (true);

CREATE POLICY "content_history_insert" ON content_history
  FOR INSERT WITH CHECK (true);

CREATE POLICY "content_history_update" ON content_history
  FOR UPDATE USING (true);

CREATE POLICY "content_history_delete" ON content_history
  FOR DELETE USING (true);

-- Create views for analytics
CREATE OR REPLACE VIEW content_by_platform AS
SELECT 
  platform,
  COUNT(*) as total_content,
  AVG(CAST(content_json->>'estimated_ctr' AS DECIMAL)) as avg_ctr,
  AVG(CAST(content_json->>'hook_strength' AS DECIMAL)) as avg_hook_strength,
  AVG(CAST(content_json->>'conversion_potential' AS DECIMAL)) as avg_conversion
FROM content_history
GROUP BY platform;

CREATE OR REPLACE VIEW content_by_brand AS
SELECT 
  brand,
  COUNT(*) as total_content,
  AVG(CAST(content_json->>'estimated_ctr' AS DECIMAL)) as avg_ctr,
  AVG(CAST(content_json->>'conversion_potential' AS DECIMAL)) as avg_conversion,
  DATE_TRUNC('day', created_at)::DATE as date
FROM content_history
GROUP BY brand, DATE_TRUNC('day', created_at);

-- Seed hook library with samples
INSERT INTO hook_library (hook_text, category, industry, performance_score, effectiveness_rating)
VALUES
  ('Agen properti masih nunggu buyer manual?', 'FOMO', 'real-estate', 0.85, 0.88),
  ('Listing udah banyak tapi leads masih sepi?', 'Pain', 'real-estate', 0.82, 0.85),
  ('Kenapa agent lain closing terus tiap minggu?', 'Curiosity', 'real-estate', 0.80, 0.82),
  ('Jangan kalah sama agent yang udah pakai ini', 'Authority', 'real-estate', 0.78, 0.80),
  ('Hari ini bisa dapet 5 leads baru, mau?', 'Urgency', 'real-estate', 0.88, 0.90),
  ('Konten viral dalam 60 detik bukan mimpi lagi', 'Urgency', 'saas', 0.87, 0.89),
  ('Trading tanpa stress, profit terus berjalan', 'Pain', 'crypto', 0.84, 0.86)
ON CONFLICT DO NOTHING;

-- Create function for auto-updated updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers
CREATE TRIGGER update_content_history_updated_at BEFORE UPDATE ON content_history
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_hook_library_updated_at BEFORE UPDATE ON hook_library
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_preferences_updated_at BEFORE UPDATE ON user_preferences
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Grant permissions
GRANT ALL ON brands TO authenticated;
GRANT ALL ON content_history TO authenticated;
GRANT ALL ON content_tags TO authenticated;
GRANT ALL ON hook_library TO authenticated;
GRANT ALL ON performance_analytics TO authenticated;
GRANT ALL ON user_preferences TO authenticated;

-- Add comments
COMMENT ON TABLE brands IS 'Master brand database with logo URLs and branding information';
COMMENT ON TABLE content_history IS 'Stores generated marketing content with metadata and performance scores';
COMMENT ON TABLE hook_library IS 'Library of proven viral hooks by category and industry';
COMMENT ON TABLE performance_analytics IS 'Tracks performance metrics of generated content';
COMMENT ON TABLE user_preferences IS 'User settings and preferences for content generation';
