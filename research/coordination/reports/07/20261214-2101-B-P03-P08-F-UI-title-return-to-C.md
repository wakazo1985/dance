# STEP DRIVE｜B→C 実コード修正と再検査（手動実行）

2026-12-14 20:59〜21:01 JST。今回のユーザー指示により既存B自動タスクを `run_now` で起動し、同会話内でinline実行。**21:00定時Cの自動実行成果ではない**。Bへの新しい定時スケジュールを設けない。

## 正規作業・前担当実体
- 正式工程 `P03→P08`、既存機能 `F-UI`、追加要求 `ADD-03`。旧 `P01-B-01` は現行IDとして使用しない。
- 入力 branch `work/ui@5b96dc53a1e9689c564cb1ce790e70180994ffc6`、原モジュール `features/ui/title-screen.mjs` blob `c6e78dc251f9a2d80af9d3dfca96bc2c622b3467`。
- Aの管理受領 `research/coordination/reports/01/20261214-2050-A-P03-P08-F-UI-B-evidence-receipt.md`、既存B→C `research/coordination/reports/07/20261214-B-P03-P08-title-UI-to-C.md` blob `1893e60e5a4e777b2ab3380f0784965899ffa06e`。
- main `index.html` blob `9c0c5d6de1b8126b52717c70cac5c448ef231446` から、`start()` は非同期、`state` は `idle/loading/playing/paused/ended`、`window.stepDriveState()` が状態を返すこと、`#status` が開始・停止・終了・音声エラーで変化する実コードを照合。現行保護本体は変更しない。

## 実際に修正・保存した機能コード
- **確認された欠落**：タイトルからゲーム開始後、ゲーム終了または音声初期化失敗時、利用者がタイトルへ戻る操作が存在しなかった。旧実装の `show()` は外部JSを呼ぶ場合に限られた。
- `work/ui/features/ui/title-screen.mjs`：ゲーム内の既存操作の直下に「タイトルへ戻る」ボタンを追加。 `stepDriveState` の `ended/idle` のときに表示、`loading/playing/paused` では表示しない。既存 `#status` の変化を `MutationObserver` で監視し、音源初期化エラーで `idle` に戻った場合もタイトルへ復帰できる。destroy時は監視を停止し、追加ボタンを削除。元の選曲/難易度/速度/offset/音量と `start.click()`、既存の `index.html` 状態機械は変更しない。
- 保存 commit `19a1f5ba01273f49ae7538260db1bf2bf3da698f`、新 blob `29ac7814f425c6468ed70b33d8c44cb763716bc8`。GitHub `update_file` 後 `fetch_file` で一致、ローカル実体の `git hash-object` も同 blob に一致。
- 新規回帰テスト `work/ui/tests/features/ui/title-return-browser.py`：保存 commit `4d4d03dc3175c69341d11160977200b0d881f971`、blob `42981e996338b2f05944bda0241dc2130dab8de4`。GitHub `create_file` 後に原文を再取得し一致、ローカル実行コードの `git hash-object` も同 blob と一致。
- **出力 branch/commit：`work/ui@4d4d03dc3175c69341d11160977200b0d881f971`**。本体index.html、avatar.js、ROADMAP、AGENTS、stage-guard、既存テスト、公開設定は一切変更なし。`[skip ci]` 付きコミットでActions追加起動なし。

## 実際の検査・合否
- `node --check features/ui/title-screen.mjs`：exit 0、JS文法 **PASS**（ローカル検査）。NodeでDOM実機品質は判定できない。
- `python tests/features/ui/title-return-browser.py`：Python Playwright + Chromium `144.0.7559.96`、**11/11 PASS、FAIL0**。実際に検査したのは初期タイトル、ボタン作成、楽曲反映、元startへの引渡し、ゲーム中/停止中の戻り抑止、終了後のボタン表示、タイトル復帰、設定同期、音声起動エラー模擬時の復帰、destroy清掃。
- 旧`title-screen-browser.py`の9条件に対応するローカル再現回帰を同じモジュールで再実行：**9/9 PASS、FAIL0**。元のリポジトリ試験をそのまま実行したのではなく、同等DOMのローカル再現版を実行。元試験自身の独立合格とは主張しない。
- 実 `index.html` + AudioContext・VRMとの結合、物理キー/タッチ/ゲームパッド、映像/音響遅延、画面/動画、独立検証10と別実行11は **UNVERIFIED**。試験は合成ホストDOMであり元ゲーム本体の実行成功と混同しない。今回の試験におけるエラーは0、API保存エラーなし。

## Cが継続する具体的未完了
1. **同じ `P03→P08 / F-UI / ADD-03`** のまま `work/ui@4d4d03dc3175c69341d11160977200b0d881f971` から引継ぎ。新規 `features/ui/`・`tests/features/ui/` の許可済み所有に限定。枝の最新SHAとC自身の競合編集中ファイルを再照合し、既済のタイトル/戻る操作を作り直さない。
2. `features/ui/title-screen-demo.html` 内の同一origin iframeが実 `index.html` を読み込み、開始→AudioContext音源再生→プレイ中はタイトルへの戻り禁止→停止/終了→タイトルへ戻るの実操作を確認。実環境で `net::ERR_BLOCKED_BY_ADMINISTRATOR` が再現するなら、正確な原文を記録し未検証維持。可能な別検査・修正を行い停止しない。
3. 音源起動失敗時のゲーム側 `#status` 表示と帰還、複数round、既存選曲・難易度・音量・offsetの退行、追加した戻るボタンの視認性を実画面で検査する。結果に基づく具体的修正・再試験を保存。
4. P08全体の `ADD-01` 背景動画、`ADD-02` カメラ、VRM視認性、FPS/同期、P09統合・P11の独立検証/監査は引き続き未完了。C→Dの新規固定報告と入力/出力 SHA、失敗原文、実行コマンドを保存・再取得。DはC未完了を受け次Aへ渡す。独立検証の自己承認禁止。

**本B実行判定：タイトル帰還の隔離機能修正と局所Chromium試験 PASS、正式P08と実製品品質はUNVERIFIED。自動定時起動成功と偽らない。**
