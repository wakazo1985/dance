> 履歴・証拠専用。旧作業指示の再利用禁止。現行指示はmainの[制作16工程](../../production-roadmap-16.md)。旧指示削除前の証拠は [固定版](https://github.com/wakazo1985/dance/blob/9f19309147567b94f44205e521dc81b4702a121b/research/coordination/reports/01/20261214-A-roadmap-P08-UI-to-B-handoff.md)（blob a4cc5512a87f0357954d9e9943ccbbd73f2e40d4）。

# A統括｜現行ROADMAP P03→P08（F-UI / ADD-03）Bへの具体引継ぎ
実施：2026-12-14、現会話での手動A統括是正。自動Aの定時実行成果と偽らない。P01に新しい小IDを追加しない。旧P01-B-01〜06は履歴であり現行作業IDではない。

## 何を制作するか（ロードマップの未着手を選択）
- **正規P工程：P03 機能設計 → P08 タイトル・背景・カメラ・UI**。既存機能ID：F-UI、既存ユーザー要求ID：ADD-03「タイトル画面」。タイトル・選曲・設定・開始への導線を完成させる。P08の後続のADD-01背景動画・ADD-02動的カメラも未完了で保持。
- **今回の継続可能な既定成果物：** ①P03の現行ゲームとのUI契約/状態遷移・未確定事項 ②`work/ui`上の実際に操作可能なタイトル画面の隔離試作（ユーザー指定ADD-03範囲）③実ブラウザ操作・既存選曲/設定/開始への引渡しを確認する回帰テスト。説明のみ・新規テストだけ・旧DDRの追加検査だけは禁止。
- **既存コード入力：** `main@index.html` blob `9c0c5d6de1b8126b52717c70cac5c448ef231446`。既存 `song` `difficulty` `start` `pause` `stop` `status` `choose/start/pause/finish/buttons` を実コードで確認。新画面がこの既存状態・選曲/設定・ゲーム開始を破壊しないように契約化する。 `main@avatar.js` blob `7949e7015e05effa81d2389e40258622e0737e64`、現行アバターキャンバスと `fit/frame` は変更せず既存表示を維持。
- **その他の入力：** main `ROADMAP.md` blob `b3a1a39d59cd57e4d52e907b6626000686d5cce9`、`AGENTS.md` blob `3a578310a7f6fc07cdf5ee6b47908510b52784bb`、`additional-requirements.md` blob `9fafbba3d35140696a1089c922fa82e6d93fbd5d`、新P01要求対照 blob `ec5cb61489617e7c8ac267616d6d7c44effab570`。
- **現在の許可枝：** `work/ui@0e4d83a5634084b59c16fd80d42daa0953eff9ae`、実機能ファイル0。新規 `features/ui/` と新規 `tests/features/ui/` は既存並行制作の担当06/承認済み所有でのみ編集。すでに所有者が実行中なら競合編集せず、Aに実体を固定報告。 `index.html`、`avatar.js`、`ROADMAP.md`、`AGENTS.md`、公開設定は保護されており今回変更禁止。最終統合とmain製品公開は禁止。

## 既存完了判定（変更禁止）
- P03：機能I/O、画面/状態、既存維持機能と失敗時処理、既存コード接続差分と未確定仕様候補の区別。
- P08：タイトルからプレイまで実操作可能、背景/カメラと譜面・全身VRMの視認性、停止再開と同期、回帰0。今回はタイトルADD-03の最初の実装範囲。P08全体の完成・独立合格と主張しない。
- P05のDDR実コード/既存テスト、P06接地82フレーム等の未達を削除しない。P09/P11/P12は依然未合格。

この手動割当そのものは製品コードではない。次の担当が**work/ui上で操作できるコードと検査を増やした時**に制作進捗として数える。旧作業番号への逆戻りや細分化ゲートは適用しない。追加課金・Codex・GitHub Actions手動起動なし。[skip ci]
