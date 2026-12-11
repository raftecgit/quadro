-- Quadro da Equipe: estrutura do banco
-- Pode ser executado mais de uma vez (só cria o que ainda não existe).

CREATE TABLE IF NOT EXISTS users (
  id            uuid PRIMARY KEY,
  email         text NOT NULL UNIQUE,
  name          text NOT NULL,
  password_hash text NOT NULL,
  phone         text NOT NULL DEFAULT '',
  is_admin      boolean NOT NULL DEFAULT false,
  active        boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone text NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS boards (
  id         uuid PRIMARY KEY,
  name       text NOT NULL,
  tint       text NOT NULL DEFAULT 'mar',
  labels     jsonb NOT NULL DEFAULT '{}'::jsonb,
  position   double precision NOT NULL,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS lists (
  id         uuid PRIMARY KEY,
  board_id   uuid NOT NULL REFERENCES boards(id) ON DELETE CASCADE,
  title      text NOT NULL,
  position   double precision NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS lists_board_idx ON lists(board_id);

CREATE TABLE IF NOT EXISTS cards (
  id          uuid PRIMARY KEY,
  board_id    uuid NOT NULL REFERENCES boards(id) ON DELETE CASCADE,
  list_id     uuid NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
  title       text NOT NULL,
  description text NOT NULL DEFAULT '',
  position    double precision NOT NULL,
  labels      text[] NOT NULL DEFAULT '{}',
  start_date      date,
  due             date,
  done            boolean NOT NULL DEFAULT false,
  completed_at    timestamptz,
  estimated_hours numeric(8,2),
  created_by      uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_by      uuid REFERENCES users(id) ON DELETE SET NULL,
  updated_at      timestamptz
);
ALTER TABLE cards ADD COLUMN IF NOT EXISTS start_date date;
ALTER TABLE cards ADD COLUMN IF NOT EXISTS completed_at timestamptz;
ALTER TABLE cards ADD COLUMN IF NOT EXISTS estimated_hours numeric(8,2);
CREATE INDEX IF NOT EXISTS cards_board_idx ON cards(board_id);
CREATE INDEX IF NOT EXISTS cards_list_idx ON cards(list_id);

CREATE TABLE IF NOT EXISTS card_assignees (
  card_id uuid NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (card_id, user_id)
);

CREATE TABLE IF NOT EXISTS checklist_items (
  id         uuid PRIMARY KEY,
  card_id    uuid NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
  text       text NOT NULL,
  done       boolean NOT NULL DEFAULT false,
  position   double precision NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS checklist_card_idx ON checklist_items(card_id);

CREATE TABLE IF NOT EXISTS comments (
  id         uuid PRIMARY KEY,
  card_id    uuid NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
  user_id    uuid REFERENCES users(id) ON DELETE SET NULL,
  text       text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS comments_card_idx ON comments(card_id);

CREATE TABLE IF NOT EXISTS card_attachments (
  id         uuid PRIMARY KEY,
  card_id    uuid NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
  user_id    uuid REFERENCES users(id) ON DELETE SET NULL,
  filename   text NOT NULL,
  mime_type  text NOT NULL,
  size_bytes integer NOT NULL,
  data       bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS attachments_card_idx ON card_attachments(card_id);

CREATE TABLE IF NOT EXISTS card_activities (
  id         uuid PRIMARY KEY,
  card_id    uuid NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
  user_id    uuid REFERENCES users(id) ON DELETE SET NULL,
  action     text NOT NULL,
  detail     text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS activities_card_idx ON card_activities(card_id);

CREATE TABLE IF NOT EXISTS card_time_logs (
  id         uuid PRIMARY KEY,
  card_id    uuid NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
  user_id    uuid REFERENCES users(id) ON DELETE SET NULL,
  hours      numeric(8,2) NOT NULL CHECK (hours > 0 AND hours <= 1000),
  work_date  date NOT NULL DEFAULT CURRENT_DATE,
  note       text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS time_logs_card_idx ON card_time_logs(card_id);

CREATE TABLE IF NOT EXISTS app_settings (
  key        text PRIMARY KEY,
  value      jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS whatsapp_messages (
  id         uuid PRIMARY KEY,
  sender_id  uuid REFERENCES users(id) ON DELETE SET NULL,
  user_id    uuid REFERENCES users(id) ON DELETE SET NULL,
  card_id    uuid REFERENCES cards(id) ON DELETE SET NULL,
  phone      text NOT NULL,
  recipient  text NOT NULL DEFAULT '',
  message    text NOT NULL,
  kind       text NOT NULL DEFAULT 'manual',
  status     text NOT NULL DEFAULT 'sent',
  error      text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS wa_msg_created_idx ON whatsapp_messages(created_at DESC);

CREATE TABLE IF NOT EXISTS password_resets (
  id         uuid PRIMARY KEY,
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash text NOT NULL,
  kind       text NOT NULL DEFAULT 'code',
  expires_at timestamptz NOT NULL,
  used_at    timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS pw_resets_user_idx ON password_resets(user_id);
CREATE INDEX IF NOT EXISTS pw_resets_hash_idx ON password_resets(token_hash);

-- Sessões de login (usada pelo connect-pg-simple)
CREATE TABLE IF NOT EXISTS "session" (
  "sid"    varchar NOT NULL COLLATE "default",
  "sess"   json NOT NULL,
  "expire" timestamp(6) NOT NULL,
  CONSTRAINT "session_pkey" PRIMARY KEY ("sid")
);
CREATE INDEX IF NOT EXISTS "IDX_session_expire" ON "session" ("expire");
