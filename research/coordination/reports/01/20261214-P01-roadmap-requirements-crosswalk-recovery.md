# STEP DRIVE｜制作P01 正式ロードマップ要求対照（既存証拠の引継ぎ）
実施：2026-12-14／現在会話からの**手動A統括補正**。B/C/Dの定時制作の成果ではない。新しい作業ID・細分化・ゲート・合格条件・仕様は一切作らない。制作工程は現行main `ROADMAP.md` のP01〜P12と元工程0〜6のみ。

## 入力（GitHubの現物と固定SHA）
- 現行 `ROADMAP.md` blob `b3a1a39d59cd57e4d52e907b6626000686d5cce9`。P01成果物＝要求ごとの既存仕様、変更/維持範囲、コード参照、未確定点、依存をまとめた要求対照表。
- `AGENTS.md` blob `3a578310a7f6fc07cdf5ee6b47908510b52784bb`。
- 追加要求の原文と未確定候補 `research/coordination/additional-requirements.md` blob `9fafbba3d35140696a1089c922fa82e6d93fbd5d`。
- 既存ゲーム `index.html` blob `9c0c5d6de1b8126b52717c70cac5c448ef231446`、既存ダンサー `avatar.js` blob `7949e7015e05effa81d2389e40258622e0737e64`。実ファイルから関数を照合。
- A初回要求記録 `research/coordination/reports/01/20261214-production-01-handoff.md` blob `e8a99621ce0d884dbb25d57db4457b6af18edb62`。
- 研究評価契約 `research/03-01-evaluation-contract.md` blob `e7144fcb81c8cc4672db199cb796cf0c71519d41`、研究証拠 `research/stage-evidence.json` blob `4fb50c07b2d0d3ab405a1458f779660d2a963cf8`。

## P01：現行の必須機能と未確定箇所の照合
| 現行機能ID | ユーザーが維持・実現を求めた機能 | 既存の実装参照（実コード） | 変更範囲と未完了・依存（未合格を隠さない） |
|---|---|---|---|
| F-DDR | 1人・4レーン、既存3曲×5難易度、方向キー/DFJK・ゲームパッド・タッチ、判定・得点・コンボ・精度・オフセット・音量・停止/再開 | `index.html`: `songs/chart/audio/time/start/pause/finish/grade/press/pollGamepad/render`、`keyMap`。音声基準は `AudioContext.currentTime` | 既存動作を維持。ホールド追加は詳細未確定。隔離 `work/ddr` のコード/テストはP04/P05候補で、main製品への接続・独立回帰は未完了。 |
| F-MOTION | VRM全身のリアルタイムダンス、左右足のリズム待機、成功入力で方向・判定・連続入力連動、MISSで中断、同時押し両足、録画の垂れ流し禁止 | `avatar.js`: `createController/event/sample/blend/apply/animate/frame` と `window.stepDriveState`。既存クリップ再生処理は存在 | ユーザー指定のAI生成・全身連動・接地/重心の完了と同一視しない。独立支持点/滑走意図の真値は不足、床貫通82フレーム、03-03 `matched_fixed_support=null`。P06/P11の実修正と独立検証が未達。 |
| F-AUDIO | 既存音源・譜面・時計を維持し、ユーザー楽曲追加と効果音 | `index.html`: `audio`（合成AudioBuffer）、`chart`、`playTrack`、`master.gain`、`time` | 追加曲のファイル登録・BPM/拍解析・難易度別譜面、独立SE再生は既存mainでは確認できない。ADD-04/05の形式/保存/具体的SE範囲は候補。P03設計→P07実装/検証。 |
| F-UI | 譜面の見やすさを維持し、タイトル・背景/動画・ダイナミックカメラ | `index.html`: `start/song/difficulty/status/field/avatarStage`、`render/choose`。 `avatar.js`: `PerspectiveCamera/fit/frame` | 現行に開始・選曲操作と固定カメラあり、別のタイトル導線・動画背景・動的カメラのADD-01/02/03完了は確認できない。P03設計→P08実装/検査。 |
| F-VRM | VRoid/VRMの読込・差替え維持、追加キャラクター登録、VRM0.x/1.0対応の検証 | `avatar.js`: `GLTFLoader/VRMLoaderPlugin/load/makeRig/clear/loadDefault`、`index.html`: `vrmFile` | 読込自体を登録・複数選択・永続保存の完成としない。標準追加/持込/永続化などは未確定な設計候補。モデルの互換性・権利・エラー処理・実描画はP03/P06/P09/P11へ。 |
| F-PERF | 既存100ms反応・50ms着拍・30fps下限/60fps目標、全機能での回帰なし | `index.html`: `AudioContext` と `requestAnimationFrame(render)`、`avatar.js`: `requestAnimationFrame(frame)` | これらのAPI使用は実端末の入力→描画/音響遅延やフレームレートの合格証拠ではない。WASM推論約620msという過去の証拠と比較し、P10に実測と改善を引き継ぐ。 |

## ADD-01〜06：指定機能を漏れなく対応付け
| 既存の要求ID | 指定内容 | 現行コードの維持対象 | 未実装・未確定として引き継ぐ範囲 |
|---|---|---|---|
| ADD-01 | 背景・ダンス中の背景動画 | `index.html` の既存ゲーム背景・譜面描画 | 動画再生・同期/停止・譜面視認性・素材権利。曲別等の切替方式は候補、P08/09/10/11へ。 |
| ADD-02 | モデルのカメラワーク | `avatar.js` `PerspectiveCamera/fit` の全身画角 | 動的構図とリズム/状態連動、全身の視認性、負荷。演出詳細は候補、P08/10/11へ。 |
| ADD-03 | タイトル画面 | `index.html` `start/choose` の選曲とゲーム開始 | タイトルから選曲/設定/開始の画面遷移と戻る動作、P03/08/11へ。 |
| ADD-04 | プレイヤーによる新曲追加 | `audio/chart/playTrack` の既存3曲と音声時計 | 持込音源、BPM/拍解析、新譜面登録/生成、権利。対応形式/保存方式/自動化範囲は未確定、P03/07/11へ。 |
| ADD-05 | 効果音 | 現行音声時計とBGM出力 | 判定・UI・カウント等の対象とSE音量の分離は候補、二重発音/素材権利を含めP03/07/11へ。 |
| ADD-06 | VRoidキャラクター追加 | `avatar.js` `load/loadDefault/clear` と既存差替え | 追加・選択・プレビュー/保存候補、0.x/1.0互換と権利。標準追加と持込の範囲は未確定、P03/06/11へ。 |

## GitHub実体の全体差分と残件（現時点のファイル構成）
- `main` 211ファイル。製品コードは `index.html/avatar.js` の旧v0.8基準。新しい `features/` または `tests/features/` はmainに存在しない。
- `work/ddr` 211ファイル：`features/ddr/` に4ファイル、`tests/features/ddr/` に18ファイル（結果JSONを含む）。DDRモジュールと隔離検査は存在するが、main製品統合や独立合格を意味しない。
- `work/motion`, `work/audio`, `work/ui`, `work/vrm`, `work/perf` の各HEADは共通 `0e4d83a5634084b59c16fd80d42daa0953eff9ae`。5本とも新しい `features/` 実装ファイル0件。単にブランチ作成済み。
- `fix/grounded-dance-prototype` は別の研究試作枝 `88c143ba4632cde6a39a4e5d5f262398f943f3ec`。研究候補を製品完成としない。
- main研究03-02は床貫通82フレームの未解決、03-03の `matched_fixed_support` はnull。研究03全体不合格で独立機能の着手を一律停止しない。
- 102のworkflow YAMLファイルは構成として確認。全ワークフローの実行・品質が合格したとは認定しない。

## 次の実作業と受入（既存ロードマップの番号のみ）
1. **P01**：本表で既存コードとユーザー指定の全機能/ADD-01〜06を照合した。B/C/Dが不明点・確定仕様と候補の区別を元台帳と再確認し、必要な追記があれば独立検証へ。P01全体の合格は未認定。旧 `P01-B-01〜06` は履歴参照専用、現行の実行・完了・受渡ゲートには使わない。
2. **P02・P03**：既存43資料・取得済みGroundLink・音声/VRM公開コードを再利用。欠けた入力と権利のみ対象に、先に機能別の固定版/関数/設計I/Oと対応する既定成果物を作る。旧データの重複収集禁止。
3. **P06・P07・P08**：依存が確定した `work/motion`・`work/audio`・`work/ui`・`work/vrm` の既存6機能枝で既定の製品機能試作を実装。特に未着手の5枝をDDRの類似テストより優先して監査し、担当・所有範囲と入力SHAを確認してから実コード変更。B/C/Dの固定職種化禁止。
4. **P05**：work/ddrの既存コード・試験を維持し、テスト量産を止めて既存DDRから実製品への接続/未解決不具合・実測を処理。実コード修正・品質検査をP01と誤計上しない。
5. **P09〜P12**：元条件を維持。全機能結合・独立検証10・別監査11・公開の全条件を満たすまでは未完了。main製品への無断統合禁止。

### A→B→C→D→次回A（本資料の扱い）
この資料は**作業中の要求対照・現物差分**であり、新たな工程指示や無許可のファイル所有を作るものではない。次BはこのP01対応表とROADMAPを取得し、Aが既存承認範囲で固定した「現在の正規P工程・その成果物・許可枝・入力SHA」に沿って残件を実施。B自身が終わらせていない同一の正規工程をCが実体の続きから継承、Dが残件を継承しAへ戻す。担当者不明の時に古い `P01-B-01` や最後のDDRだけを機械的に再実行しない。報告・実行ログは新規GitHubファイルで保存・再取得し、修正と検査を最優先する。

判定：**P01表作成＝この資料として実施。P01正式合格＝UNVERIFIED、P02〜P12完成＝未承認。** 合格条件やROADMAP/AGENTS/guard・製品本体を変更していない。追加課金・Actions追加実行なし。[skip ci]
