import { Hono } from "hono";
import { requireAccess, type AppEnv } from "./access";

const app = new Hono<AppEnv>();

app.get("/healthz", (c) => c.text("ok"));

app.use("*", requireAccess);

app.get("/", (c) =>
  c.html(
    <html lang="ja">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>店舗診断ツール</title>
      </head>
      <body>
        <h1>店舗診断ツール</h1>
        <p>ログイン中: {c.get("userEmail")}</p>
        <p>店の検索（T2・T3）はこれから作ります。</p>
      </body>
    </html>,
  ),
);

export default {
  fetch: app.fetch,
  // 毎朝の見込み客探し。中身は T6 で実装する。
  async scheduled(_controller, _env, _ctx) {},
} satisfies ExportedHandler<AppEnv["Bindings"]>;
