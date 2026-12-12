# shop-diagnosis（店舗診断ツール）

株式会社ハックツの社内向けツール。店名を入れると、Googleマップ上の店の状態・近所の同業との差・HPを出した場合の見込みを1画面にまとめ、店に渡す「Googleマップ集客診断」レポートを作る。

- 設計書（正本）: https://claude.ai/artifact/9UxL2wMFyM9aBjTbmS39gz
- 要約: docs/design.md
- プロダクト仕様（1段目）: docs/product-spec.md
- 作業の分け方: docs/tasks.md
- エージェント向けのルール: AGENTS.md

社内専用。公開しない。

## 開発の始め方

```sh
npm install
cp .dev.vars.example .dev.vars     # 秘密はここに書く（git に入れない）
npm run db:migrate:local
npm run dev                        # http://localhost:8787
```

ローカルでは `.dev.vars` の `DEV_SKIP_ACCESS=1` で Access の検証を飛ばす。`wrangler.jsonc` を変えたら `npm run types` で型を作り直す。

## 本番の準備（アカウントが決まってから）

1. **D1**: `npx wrangler d1 create shop-diagnosis` → 出た `database_id` を `wrangler.jsonc` に入れて `npm run db:migrate:remote`
2. **秘密**: `npx wrangler secret put GOOGLE_MAPS_API_KEY` / `npx wrangler secret put SLACK_WEBHOOK_URL`（本番では `DEV_SKIP_ACCESS` を入れない）
3. **Cloudflare Access**: Zero Trust → Access → Applications で、このツールのカスタムドメインに Self-hosted アプリを作り、社内のメールドメインだけを許可。アプリの AUD タグとチームドメイン（`<team>.cloudflareaccess.com`）を `wrangler.jsonc` の `ACCESS_AUD` / `ACCESS_TEAM_DOMAIN` に入れる。Worker 側でも JWT を検証するので、Access を外すと全リクエストが 403 になる。`workers.dev` の URL は閉じてある。
4. **Google Cloud**:
   - Places API (New) だけを有効にし、API キーを「Places API (New)」に制限する
   - Billing → Budgets & alerts で月の予算（例: 3,000円）とアラート 50% / 90% / 100% を設定する
   - APIs & Services → Places API (New) → Quotas で1日の上限（例: Text Search 300回）を入れる。予算アラートは止めてくれないので、上限で止める
5. デプロイ: `npm run deploy`。毎朝 8:00（JST）に Cron が動く（中身は T6）。

規約の確認メモ: docs/google-terms.md
