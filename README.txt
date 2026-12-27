鹿児島弁ピクトグラム Webアプリ Ver.0.8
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
