# osaka2026 — セキュリティ啓発デモ

元の「そして神戸」ページと **PBKDF2 + AES-GCM による動画のパスワード保護を保持**し、ログイン失敗時に「無害なブラウザー情報」を大阪弁で1つずつ表示するデモを追加しました。

## 仕様
- パスワードは既存のローカル復号処理にのみ使用します。**保存・送信・表示しません**。
- 失敗ごとにブラウザー言語、端末種別、タイムゾーンなど、ページから取得できる低リスクな情報を大阪弁で1つずつ提示します。
- **利用者がチェックボックスで同意した場合のみ**、日時・成功/失敗・匿名セッションID・失敗回数・ブラウザー言語・端末区分・タイムゾーン・画面幅・HTTPS有無をGoogle Sheetsへ記録できます。
- 生のIPアドレス、正確な現在地、氏名、メールアドレス、入力パスワード、トークン、完全なUser-Agentは収集しません。
- 6回失敗で **「1ビットコイン払ってや〜」という明示的なジョーク**とQRを表示。**支払先・ウォレットアドレス・決済機能はありません**。
- QRは同じサイトの `privacy.html` に移動し、注意喚起後にブラウザー制約の範囲で空白ページへ切り替えます。ブラウザーによってはタブ自体は閉じられません。

## Google Sheets への実際のログ記録を有効化する手順
対象スプレッドシート: https://docs.google.com/spreadsheets/d/1Dhw4OKq90HT7bmzJMLZY1Vj5wlTGNEXT4qVrNM6pePI/edit

1. 対象Sheetから「拡張機能 > Apps Script」を開き、`apps-script/Code.gs` の内容を貼り付けて保存。
2. 「デプロイ > 新しいデプロイ > ウェブアプリ」を選択。実行ユーザーを所有者、アクセス範囲を適切に設定。外部参加者の匿名記録を試す場合は公開アクセス設定が必要ですが、第三者からの不正送信を完全には防げません。**本番用途では認証付きバックエンドを採用してください**。
3. 発行された `https://script.google.com/macros/s/.../exec` のURLを `index.html` の `LOG_ENDPOINT` 定数へ設定して再公開。
4. ログを記録したい利用者がチェックボックスに同意したときだけ送信されます。**未設定の場合、Google Sheetsにはログは書かれません**。
5. Google Sheetsの共有権限は限定し、アクセス権と保管期間を管理してください。

## QRの注意
QRはページが実際に公開されているホストの `privacy.html` にリンクします。
QR画像の表示に第三者のQR生成サービスを使用します。このサービスには遷移先URLが送られますが、パスワードやログデータは送られません。オフライン運用には同梱QR生成ライブラリへの切り替えが必要です。

## AI provenance
- 2026-12-20 / OpenAI ChatGPT (GPT-6)
- Conversation: osaka2026 ログイン情報
- Changes: consent-based anonymized logging, Osaka-dialect harmless reveals, awareness QR, no-payment joke, Apps Script sample.
- Original site content and video encryption preserved.
