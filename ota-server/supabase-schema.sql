-- Chạy đoạn SQL này 1 lần trong Supabase Dashboard -> SQL Editor
CREATE TABLE IF NOT EXISTS lumiflix_store (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Bật RLS (chỉ service_role key từ Rust server mới đọc/ghi được)
ALTER TABLE lumiflix_store ENABLE ROW LEVEL SECURITY;
