# P01-B-01 / F-DDR｜32件超の未消費アバターイベント回収の実装・検査・引継ぎ
2026-12-14 19:36 JST。**利用者との現会話で行った手動実作業**。B/C/D/Aの定時自動実行成果ではない。実行者と検証者の独立性は未成立。既存ROADMAP/AGENTS/品質条件を一切変更しない。

## 固定入力・出力コミット
- 作業ID：`P01-B-01 / F-DDR`、許可済み作業枝：`work/ddr`。既存製品main、保護ファイルは変更しない。
- 入力 work/ddr `cc7216f1fd31b2bb35f8640f11f67db6a688e6e1`。入力モジュールGit blob：`session.mjs=f558900ac0f383e84166cf79f156382424dc3e76`、`avatar-state.mjs=7f17de1849957986bdb1e9015306d8d29a48ff77`、`runtime.mjs=0dd1d45ba40357de5909b5845dab3338585c72f5`。ローカル実体のgit hash-object 3/3一致を確認。
- 出力 work/ddr HEAD `bd63b05185ea168f386259fdd1293d90ae57e31b`。途中コミット `8fb16b779a5d177f27e974ea5e23497b12722522`（機能）、`fe629bc1cd16a6047eef0b4e48ad0761308bf472`（Node試験）。元のコード/テストは無変更、新規3ファイルを保存。
- **機能実装**：`features/ddr/event-consumer.mjs` blob `8dc38f0784627e906df3db87573bfbebc3d17bc8`。既存 `avatarState()` の最後32件表示は維持。外部Consumerが `createEventConsumer(runtime).poll()` で全未消費イベントを連続ID/元noteIdで取得し、重複読込0、round更新時にカーソルリセット、同一round内で履歴が短縮された場合は黙って消失させずエラーを報告。
- **新規Node検査**：`tests/features/ddr/event-consumer.test.mjs` blob `f1dafd386f966d8f9971179100e7cc997a19e182`。3曲×5難易度で未読48イベントを残しても全件回収。全264ノーツまでの残分読込、重複なし、旧32件投影保持。3曲×round切替におけるIDリセット。無効履歴/誤引数の検証。
- **新規ブラウザ検査**：`tests/features/ddr/browser-event-consumer.py` blob `9cfb37a873e262a95ad16e06167a1f142cd1ea3b`。Chromiumの実AudioContext/AudioBufferSource API上で、独立した時刻注入を使い、全15譜面（計2196ノーツ）を検査。実音声サンプルや物理ユーザー入力の試験ではない。新規ファイルはいずれもGitHub保存後に再取得してblob SHA一致を確認。

## 実際のテスト・不合格の修正
- `node --test tests/features/ddr/event-consumer.test.mjs tests/features/ddr/sampled-deadline-contract.test.mjs` (Node v22.16.0) : **156テスト、PASS 156、FAIL 0、exit 0**、約1.65秒。内訳：前回のサンプル時計136ケース＋今回のConsumer20ケース。
- 初回Consumerテストで **FAIL3（restart testでclock originが旧roundのまま）** が出た。テストの新round基準を `c.base=notes[44].t+1; c.setTime(c.base)` に固定し、出力と判定を変えず再試験で3件すべて解消。初回失敗を隠さない。
- `python tests/features/ddr/browser-event-consumer.py` (Python Playwright、Chromium `144.0.7559.96`) : **15ケースPASS、FAIL0、計2196ノーツ、終了0**。初回テストハーネスの `page.evaluate()` に引数を3つ渡すTypeErrorを修正し、保存版では `page.evaluate(JS,SOURCES)` を使用。合成イベント時計による試験であることを明記。
- 旧32件窓はそのまま、未消費イベントは全履歴から回収可能になった**隔離モジュールの局所機能実装**。元の `runtime.mjs` と `avatar-state.mjs` は変更していない。消費側VRM/製品画面への接続は未実施。この局所PASSを実ゲーム全体PASSとしない。

## 未完了とA→B→C→D→次回Aへの具体的再開
1. Aは本GitHub保存記録と work/ddr `bd63b05...` を再取得して今の固定入力と照合。19:30自動タスクは記録上completedでもAが割当・ログ保存を完遂せず、**自動制作の成功とは認定しない**。最新のD→A報告と同一IDを統括台帳に結び、Bへ実作業の再開位置を渡す。DからBへの直接送達禁止。
2. 次Bは既存 `features/ddr/event-consumer.mjs` を作り直さず、現在の隔離 `runtime.mjs` の実入力/VRM連携のための呼出し口と消費側コードを、許可済みwork/ddrの範囲で実装・保存。単にConsumerだけが存在しても製品は変わらないので、呼び出し連携と「>32未読から途切れない」検査を追加。
3. 次Cは実AudioContext時計・実キー/タッチ/ゲームパッド・同時押し・pause/resume・offset・33件以上の未消費と連続roundをブラウザ上で独立再検査。今回の時計注入や合成イベントによるPASSを物理音響・入力遅延・VRM実描画のPASSにしない。元の150BPM「nominal順vs実サンプル順」の時刻前提差も実イベントID/観測時刻付きで切り分ける。
4. 次Dは未関与者の独立検証/別実行の監査11と競合しないよう、C残件を直接進め、まだ同一作業IDで未達があれば修正・再試験。自分が変更した箇所を自己合格させない。D→A報告はGitHubへ新規保存・再取得する。
5. A/B/C/Dの各実行は日時、入力/出力SHA、変更ファイル、テストと原因、FAIL/UNVERIFIED、次担当の再開位置を**毎回GitHubへ実保存・再取得**。ChatGPTのスケジュールcompleted・手動と定時を混同しない。

**局所の実行試験：Node156/156、ブラウザ15/15。製品統合、物理入力/実VRM、全工程品質、独立監査、自動タスクの正常化：未完了・UNVERIFIED。** 追加課金、Codex、Actions手動起動、製品mainへの統合や公開、ロードマップ改変、VLOID/ビトアス変更なし。[skip ci]。
