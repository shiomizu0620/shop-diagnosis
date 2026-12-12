# Google Maps Platform の規約メモ（T7）

確認日: 2026-12-12。規約は頻繁に改定されるので、リリース前と3か月ごとに出典を見直す。
法務の確認ではなく、開発で守る線を決めるためのメモ。判断がつかない点は「未確認」として残す。

## 出典
- Places API の方針と出典表示: https://developers.google.com/maps/documentation/places/web-service/policies
- Service Specific Terms（現行）: https://cloud.google.com/maps-platform/terms/maps-service-terms
  - 2026-11-24 版（アーカイブ）でも Places API 部分は同じ文言: https://cloud.google.com/archive/maps-platform/terms/maps-service-terms-20261124
- Google Maps Platform Terms of Service（本体の禁止事項 3.2.3）: https://cloud.google.com/maps-platform/terms

## 1. 保存してよいもの

| 項目 | 可否 | 根拠 |
|---|---|---|
| `place_id`（`id`） | 期限なく保存してよい | Service Specific Terms A.3「place_id from Places API」をキャッシュしてよい。Policies「store place ID values indefinitely」 |
| 緯度・経度 | 最長30日まで一時保存可。30日で削除 | Service Specific Terms「Places API」15.3 |
| それ以外（店名・住所・電話・評価・口コミ数・写真・営業時間・websiteUri など） | 保存しない。表示のたびに API から取る | Policies「must not pre-fetch, cache, or store Places API content beyond the allowed exceptions」 |

この repo での扱い:
- D1 には `place_id` と、自社で作った値（検索に使った地域・業種の言葉、判定結果、聞き取り、課金回数）だけを置く（`migrations/0001_init.sql`）。
- 緯度・経度も保存しない（30日削除の仕組みを作るより、毎回取るほうが簡単）。
- Workers の Cache API / KV に API の応答を置かない。

## 2. 表示のルール

- 地図なしで出してよい。ただし地図を出すなら Google の地図だけ（Leaflet + OpenStreetMap などと混ぜない）。— Service Specific Terms 15.1 / 15.2
- 地図なしで Places のデータを出すときは Google のロゴを出す。場所が狭いときだけ文字の「Google Maps」でもよい。— Policies
  - ロゴ: 改変しない、縦横比を保つ、高さ 16〜19dp
  - 文字: 「Google Maps」の表記を変えない・訳さない・折り返さない、`translate="no"`、12〜16sp、色は白 / #1F1F1F / #5E5E5E（コントラスト 4.5:1 以上）
  - 置き場所: その内容と同じ枠の上か下。他の内容と見分けがつくように。
- 店ごとに Google マップへのリンク（`googleMapsUri`）を付ける。— Policies
- 口コミの本文や写真を出すときは投稿者の名前・アイコン・プロフィールへのリンクを出す。→ 1段目は口コミ「数」と評価だけにし、本文と写真は出さない。
- 応答に第三者の出典（`attributions`）があれば一緒に出す。

この repo での扱い:
- 比較表（T3）と印刷レポート（T5）の表の下に「Google Maps」の出典表示を共通部品で出す。
- 印刷レポートでは `googleMapsUri` を短い文字列か QR で載せる（紙ではリンクが押せないため）。

## 3. してはいけないこと（AGENTS.md と同じ）
- Google マップの画面を自動で読む（スクレイピング）。
- API の応答を貯めて、自前の店舗データベースを作る。

## 未確認（実装は止めず、TODO として残す）
1. **Slack への投稿（T6）**: Slack の履歴に店名・評価が残ると「保存」に当たるおそれがある。
   当面は `place_id`・`googleMapsUri`・店名と「HPなし・口コミ30件以上」の判定結果だけを流し、出典「Google Maps」を添える。評価の数値や住所は流さない。
2. **印刷レポートを店に渡すこと（T5）**: 紙で手渡すことが「表示」として許されるか、規約に明記がない。出典とリンクを載せた上で、対象の店自身の情報と近所の比較だけに絞る。
3. **「できていないこと」の判定（T4）**: Places のデータから判定した結果を D1 に残すと、「Google Maps Content をもとに作った内容」に当たるおそれがある（ToS 3.2.3）。当面は判定結果を保存せず、表示のたびに計算する。
4. ToS 本体 3.2.3 の文言は今回のメモでは要約のみ。リリース前に原文で確認する。
