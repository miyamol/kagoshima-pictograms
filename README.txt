鹿児島弁ピクトグラム Webアプリ Ver.0.9.2
====================================

【Ver.0.8 更新内容】
- 「すべて」表示時、80点のピクトグラムをアクセスごとにランダムな順番で表示。
- ランダム順はページを開いた時に一度だけ決定し、検索入力のたびに並び替わることはありません。
- カテゴリ別表示は従来どおり登録番号順を維持。
- 検索・詳細表示・個別URL・画像ダウンロード・共有・今日のおすすめ・トップページ・利用ガイドラインはVer.0.7の仕様を維持。

【GitHub Pagesでの公開方法】
1. ZIPを展開し、中にある index.html、app.js、styles.css、usage-policy.html、data、assets をリポジトリの最上位（root）に置きます。
2. GitHubでリポジトリを作成し、ファイル一式をアップロードして commit します。
3. リポジトリの Settings → Pages を開きます。
4. Build and deployment の Source を「Deploy from a branch」に設定します。
5. Branch を公開したいブランチ（通常は main）、Folder を「/(root)」にして Save します。
6. Pagesに表示されるURLで公開状態を確認します。

※GitHub Pagesの公開サイトは、URLを知っている人なら原則アクセスできます。リポジトリをPrivateにしても、公開サイト自体は公開されます。試験公開中は個人情報や非公開情報を置かないでください。

【ローカルでの確認】
1. このフォルダ内でターミナルを開きます。
2. Pythonがインストールされている場合、次を実行します。
   python -m http.server 8000
3. ブラウザで http://localhost:8000 を開きます。

※index.htmlを直接ダブルクリックするfile://方式では、ブラウザの制限によりJSONデータの読み込みが動かない場合があります。ローカルサーバー経由で開いてください。

【主な構成】
- index.html：トップ・一覧・詳細
- usage-policy.html：利用ガイドライン
- styles.css：レスポンシブデザイン
- app.js：検索・分類・詳細表示・共有・おすすめ・ランダム表示
- data/pictograms.json：80点のピクトグラム情報
- assets/pictograms：白背景PNG
- assets/transparent：背景透過PNG
- assets/hero-symbol-21.png / 22.png / 25.png：トップ表示用シンボル
- assets/sheets/all-80.png：80点一覧シート

【更新履歴】
Ver.0.8： 「すべて」表示時のランダム並び替えを追加。カテゴリ別表示は登録番号順を維持。
Ver.0.7：トップページデザイン・紹介文・利用案内および詳細ガイドラインを更新。
Ver.0.6：全80点収録版。48「はんとけっ」の再トリミングを反映。


Ver.0.8.1: 修正トップページの代表ピクトグラム画像サイズとCSSキャッシュ対策。


Ver.0.9.2：19番「ひっとべ」の英語表記を HitToBe に統一し、備考に「なりたいものになるためにひっとべ！」という前向きなニュアンスを追加。

Ver.0.10.0：詳細画面の「備考」と「図案・制作エピソード」を統合し、「ひとこと」に変更。既存の説明・備考を新フィールド hitoKoto にまとめ、使用例欄は維持。19番「ひっとべ」のHitToBe表記と前向きな備考を反映。

Ver.0.11.0：全80点の「ひとこと」を統合確定稿に更新。本文中の呼称を「作品」ではなく「ピクトグラム」に統一。使用例欄は独立して維持。


Ver.0.11.1 (mobile layout adjustment)
- Fixed the hero call-to-action wrapping vertically on narrow smartphone screens.
- Fixed the detail navigation being positioned as the global mobile menu because both use the nav element.
- Kept the detail navigation in normal flow and improved button sizing on small screens.


Ver.0.11.2 (image sharing update)
- On supported mobile browsers, “Xでシェア” opens the native share sheet with the current pictogram image attached as a file, plus post text and its page URL.
- If file sharing is unavailable, falls back to X web intent with text and URL; the X web intent cannot attach image files directly.


Ver.0.11.3 (X hashtag)
- Added #鹿児島弁ピクトグラム to X share text, including image-file sharing and web-intent fallback.

Ver.0.12.0（クイズ機能追加）
- ヘッダーに「クイズ」タブを追加。
- 意味当て・英語表記・ピクトグラムの3コースを実装。
- 既存の data/pictograms.json と画像を利用し、各コース10問をランダム出題。
- 4択、即時正誤判定、解説、スコア・正答率表示、再挑戦に対応。
- クイズ専用の画像ファイルやデータファイルは追加せず、既存データを活用。

Ver.0.16.3：SNS共有文言を「ピクトグラム名称（英語風表記）・意味・URL・#鹿児島弁ピクトグラム」に整理。iPhoneのホーム画面への追加方法を、ユーザー提供の操作画像5点を用いた home-screen.html として追加。トップページのナビゲーションおよび共有エリアから説明ページへ移動可能。
