ALTER TABLE users
ADD COLUMN IF NOT EXISTS password_hash TEXT;

ALTER TABLE users
ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'student'
CHECK (role IN ('student', 'admin'));