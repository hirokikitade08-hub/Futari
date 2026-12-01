# Futari Firebase セットアップ

## 重要
このZIPには、共有されたWebアプリ設定値と夫婦2人の許可メールアドレスを入力済みです。Firebase Console側のAuthentication・Firestore・認証ドメイン設定を済ませてから公開してください。

## 1. Firebaseプロジェクト
1. https://console.firebase.google.com/ を開く
2. プロジェクトを作成（Spark / 無料プラン）
3. Authentication > Sign-in method > Google を有効化
4. Firestore Databaseを作成（本番モードで開始）
5. Project settings > General > Your apps からWebアプリを追加
6. 表示されたFirebase configが `firebase-config.js` の内容と一致することを確認

## 2. 認証ドメイン
Authentication > Settings > Authorized domains に、GitHub Pagesのホスト名を追加する。
例: `yourname.github.io`（URLの `https://` とリポジトリ名 `/Futari/` は含めない）

## 3. Firestoreルール
Firestore > Rules に `firestore.rules` の内容を貼り付ける。
夫婦2人のメールアドレスは入力済み。夫婦以外のアカウントは拒否される。

## 4. GitHub Pages
`firebase-config.js`、`firebase-sync.js`、`firestore.rules`を含む全ファイルを、既存のGitHub Pagesブランチのルートにアップロードする。

## 5. 初回起動
1. 公開URLを開く
2. 夫のGoogleアカウントでログイン
3. 妻のiPhoneでも同じURLを開き、妻のGoogleアカウントでログイン
4. Firestoreで共有データが作成される

## 注意
- Googleログインはブラウザの認証状態を保持する設定です。通常は毎回ログイン不要です。
- Firebase Web configのAPI keyは公開クライアント用識別子です。アクセス制御はFirestore Rulesで行います。
- この試作の同期は支出配列と設定を共有ドキュメントに保存する簡易方式です。データ件数が大きくなったら、支出1件ごとのFirestoreドキュメント方式へ移行するのが望ましいです。
- 夫婦で同時に同じタイミングで更新した場合、簡易同期では更新が競合する可能性があります。実運用前に競合制御と月別精算履歴を追加してください。
- Google認証はSafari等のブラウザで行ってください。iPhoneのホーム画面追加アプリでもブラウザ認証状態が利用できますが、認証動作は実機確認が必要です。
