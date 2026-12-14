# STEP DRIVE｜B→C　制作P03→P08 / F-UI / ADD-03
2026-12-14 現会話中の既存B自動再開タスク`run_now`による**インライン手動実行**。自動スケジュール枠やB別チャットの成果ではない。指示済みのA→B→C→D→次回Aを継続。勝手な細分化IDなし。

## 取得した固定入力
- `main ROADMAP.md` blob `b3a1a39d59cd57e4d52e907b6626000686d5cce9`。正規工程P03（入力出力・状態図・既存コードとの接続）からP08（タイトルからプレイまで実操作可能）の既存成果のみ対象。旧P01-B-01〜06は実行IDではない。
- `main AGENTS.md` blob `3a578310a7f6fc07cdf5ee6b47908510b52784bb`。
- `main index.html` blob `9c0c5d6de1b8126b52717c70cac5c448ef231446`。確認した実DOM ID: `song/difficulty/speed/offset/volume/start`; 実コード `choose/start/pause/finish/buttons/time`。特に `start` は元の既存クリック関数が所有、`song/difficulty` は `change`、`speed/offset/volume` は `input`。
- `main avatar.js` blob `7949e7015e05effa81d2389e40258622e0737e64`。VRMの既存キャンバス・モデル読み込みは不変更。
- `additional-requirements.md` blob `9fafbba3d35140696a1089c922fa82e6d93fbd5d`（ADD-03「タイトル画面」）。Bに対するAからの[正規P工程の作業割当](../01/20261214-A-roadmap-P08-UI-to-B-handoff.md) blob `a4cc5512a87f0357954d9e9943ccbbd73f2e40d4`、commit `273bb13cefc767b54d45eec6f3d50bda54c8e08c`。
- 入力許可枝 `work/ui@0e4d83a5634084b59c16fd80d42daa0953eff9ae`。本作業以前は機能別新規コード0。既存`index.html/avatar.js`保護ファイルを変更しない。

## 今回の**実際に保存したプログラム**
1. `work/ui/features/ui/title-screen.mjs` blob `c6e78dc251f9a2d80af9d3dfca96bc2c622b3467`。既存本体のDOMを使うタイトルUI。楽曲・難易度の`change`、スクロール速度・判定補正・音量の`input`を元コントロールに反映し、STARTから元の `start.click()` へ渡す。元ゲームを非表示から復帰、ゲーム中再表示禁止、終了後の設定再同期、destroyを実装。別の音声時計・判定・曲の生成や勝手なゲーム仕様を追加しない。初回コミット`b7669f41951f8d7368af5e651a1e75905091f43c`、横はみ出し修正`7ed7bb856ff4e9e79211d9ab67606da3ff66f4e9`。
2. `work/ui/tests/features/ui/title-screen-browser.py` blob `04a799f8892049ccad0ec6941f8714eabccab364`。Chromiumの本物のDOM上に、既存ゲームと同じID/属性を持つテストコントロールを配置して9条件を検査。コード取得後ローカルの`git hash-object`とこのGitHub blobが一致した固定ソースを実使用。
3. `work/ui/features/ui/title-screen-demo.html` blob `165746ab25d1add44a0fd6fb8e7939972576042c`。同一オリジンの既存`index.html`をiframeで読み込み、そのDOMにタイトルモジュールを装着する隔離プレビュー（保護本体は無変更）。プレビュー自体の原本表示検査は未合格。
- 出力`work/ui` HEAD commit **`5b96dc53a1e9689c564cb1ce790e70180994ffc6`**。上記3ファイルはいずれもGitHub保存→再取得して内容一致、ローカルコード/blobも一致。

## 実行した検査・失敗と是正
- `python tests/features/ui/title-screen-browser.py`：Python Playwright、Chromium `144.0.7559.96`。**9検査PASS/0FAIL**、対象はタイトル初期表示・5設定引渡し・390px幅のはみ出し0・元START処理・プレイ中の不正な再表示防止・終了後の再表示/設定同期・次ラウンド・破棄・無効初期化拒否。
- 初回実装は390px幅の横はみ出し不合格1。CSSのwidth/box-sizing/min-widthを現物修正して同じ検査を再実行、9/9で解消。単にテストの期待値を下げない。
- 別のiframeテスト：Playwright `page.set_content` の同一オリジン `srcdoc`フレーム内で、モジュールをBlob importしてタイトル表示→楽曲反映→既存STARTクリック→ゲーム表示を実操作で検査。**4検査PASS/0FAIL**。テストは既存ゲームIDのスタブであり本体`index.html`/音声時計/VRMの実動作ではない。
- 実際の隔離デモURLへの `page.goto(http://127.0.0.1:8766/...)` と`file://`は、環境制限 `net::ERR_BLOCKED_BY_ADMINISTRATOR` で失敗。**正式なindex.html読込の実ブラウザ結合は未検証**。この失敗をPASSに数えない。
- `python -m http.server`は検証目的のローカルのみで、外部公開・Actions実行・追加課金はない。

## P03の現時点の接続契約（既存仕様を改変しない）
- タイトル `host`と元ゲーム`game`は同一Document。元ゲームは`song/difficulty/speed/offset/volume/start`の既存DOM、元コードのイベントと開始ボタンを所有。
- タイトルの5設定は既存コントロールへイベント伝播。元ゲームの状態/時計/採点には触れない。開始前のみ元gameを非表示、STARTで表示→元`start.click()`。既存ゲームが`playing/paused/loading`の場合はタイトル再表示不可。終了・初期状態は再表示可能。
- 負荷、画角、背景、実音響、VRM、物理キー/タッチ/ゲームパッド、元ゲーム側の開始非同期エラーなど、未試験の条件は独立PASSではない。P08全体の独立検証前に合格とはしない。

## Cへの具体再開点（Bの同一正規P工程を引き継ぐ）
1. `work/ui@5b96dc53a1e9689c564cb1ce790e70180994ffc6` の3新規ファイルを実取得し、blob SHAを照合。**旧P01-B-01／DDRテストの追加に戻らない。**
2. 正規`P03→P08 / F-UI / ADD-03`の**実装未完成部分を継続**。許可済みの対象は新規`features/ui/`、`tests/features/ui/`。既存保護`index.html/avatar.js`を無断編集しない。元タイトルプレビューのiframeを実`index.html`に接続したブラウザ動作を、実行可能な環境で証明。制限がある場合は正確なエラーを固定して、同じ機能の実行可能な別検査・修正を進める。
3. 元の`start()`のAudioContext再生、選曲/難易度・offset・速度・音量の反映、再開/停止/終了、タイトル切替時のゲームpad・既存VRM表示とレイアウトを検査。不一致なら局所修正して再試験。実製品統合にはAが元`index.html`の対象ファイル所有と基準SHAを明示許可する必要あり。
4. P08全体ではADD-01背景動画・ADD-02動的カメラ、実画面視認性・負荷・同期・既存機能回帰を別未完了として保持し、Cが許可済みの依存のある実装を進める。C→Dの実体/合否/残件/commit/blobを必ずGitHubへ保存・再取得する。Dが残件を続け、独立検証10/監査11を別実行。D→Aで返す。

**判定：Bのタイトル隔離コードはGitHubに新規実装。局所DOM試験9/9と合成iframe試験4/4 PASS。実ゲーム`index.html`を使う統合、ADD-01/02、P08全体、独立検証/監査、正式公開はUNVERIFIED/未達。** 合格条件変更なし、Actions手動実行・Codex・追加課金なし。[skip ci]
