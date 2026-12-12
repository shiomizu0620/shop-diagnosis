# エージェント向けのルール

## 守ること
- 外部データは Google Places API（New）など公式APIだけで取る。Googleマップ・Instagram・予約サイトなどの画面を自動で読み取らない（スクレイピング禁止）。
- Places API で取った店の情報は、店のID（place_id）以外を長く保存しない。保存・表示・出典表示のルールは Google Maps Platform の規約を確認してから実装する（未確認の点は TODO として残す）。
- 数字には必ず段階を付ける: `estimate`（推計・幅つき・根拠つき）/ `interview`（聞き取り・日付つき）/ `measured`（実測・出どころつき）。新しい段階の値があれば古い段階より優先する。
- 推計の売上・客数は社内画面だけに出し、店に渡すレポートには出さない。
- APIキー・Webhook URL などの秘密はコードに書かない。Cloudflare の secrets / .dev.vars（gitignore）を使う。
- 個人名・個人の連絡先は扱わない。店の公開情報（店名・住所・電話）まで。

## 技術の前提（案）
- Cloudflare Workers（TypeScript）+ D1 + Cron Triggers
- 社内の人だけが入れるよう Cloudflare Access をかける
- Slack 通知は Incoming Webhook

## 作業の約束
- 何を作るかは docs/product-spec.md。規約の線は docs/google-terms.md。「未確認」の項目に触れる実装は TODO コメントを残す。
- 変更後は `npm run typecheck` を通す。`wrangler.jsonc` を変えたら `npm run types` も。
- D1 のスキーマ変更は `migrations/` に新しい番号のファイルを足す（既存ファイルは書き換えない）。
