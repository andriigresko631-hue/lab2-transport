CREATE TABLE IF NOT EXISTS feedback (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  category text NOT NULL CHECK (category IN ('schedule', 'accessibility', 'other')),
  message text NOT NULL CHECK (char_length(message) BETWEEN 10 AND 1000),
  created_at timestamptz NOT NULL DEFAULT now()
);

