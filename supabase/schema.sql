-- Users (handled by Supabase Auth)

-- Portfolios (replaces holdings to match frontend)
CREATE TABLE portfolios (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users,
  symbol text,        -- 'RELIANCE.NS', 'AAPL'
  name text,          -- 'Reliance Industries'
  type text,          -- 'Stock', 'ETF', 'Crypto'
  quantity numeric,
  created_at timestamp DEFAULT now()
);

-- Impact analyses (save history)
CREATE TABLE analyses (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users,
  query text,
  brief jsonb,
  impacts jsonb,
  created_at timestamp DEFAULT now()
);

-- RLS Policies for portfolios
ALTER TABLE portfolios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own portfolio"
  ON portfolios FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own portfolio items"
  ON portfolios FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own portfolio items"
  ON portfolios FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own portfolio items"
  ON portfolios FOR UPDATE
  USING (auth.uid() = user_id);
