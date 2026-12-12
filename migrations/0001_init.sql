-- 規約上、Places API の内容は place_id 以外を長く保存しない（AGENTS.md / docs/google-terms.md）。
-- ここには place_id と、自社で作った情報（判定結果・聞き取り・Slack 投稿の記録）だけを置く。

-- 見込み客として Slack に流した店（重複投稿の防止用）
CREATE TABLE prospects_posted (
  place_id    TEXT PRIMARY KEY,
  area        TEXT NOT NULL,          -- 検索に使った地域（自社の入力値）
  category    TEXT NOT NULL,          -- 検索に使った業種の言葉（自社の入力値）
  posted_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 数字の3段階（estimate / interview / measured）。2段目で使うので枠だけ先に作る。
CREATE TABLE shop_metrics (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  place_id    TEXT NOT NULL,
  metric      TEXT NOT NULL,          -- 例: monthly_revenue, staff_count
  stage       TEXT NOT NULL CHECK (stage IN ('estimate', 'interview', 'measured')),
  value_low   REAL,
  value_high  REAL,
  value       REAL,
  basis       TEXT NOT NULL,          -- 根拠・聞き取り日・出どころ
  recorded_by TEXT,                   -- Access のメールアドレス（社内の人）
  recorded_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_shop_metrics_place ON shop_metrics (place_id, metric, recorded_at);

-- Places API の呼び出し回数（課金の見張り用。店の内容は持たない）
CREATE TABLE api_calls (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  api         TEXT NOT NULL,          -- 例: places.searchText
  sku         TEXT NOT NULL,          -- 例: text_search_enterprise
  status      INTEGER NOT NULL,
  called_at   TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_api_calls_month ON api_calls (sku, called_at);
