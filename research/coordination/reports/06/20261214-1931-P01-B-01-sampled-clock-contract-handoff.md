# P01-B-01 / F-DDR｜サンプル時計の独立期待列136検査・次工程引継ぎ
実施：2026-12-14 19:2x〜19:31 JST、利用者との現会話における**手動実作業**。B/C/D/Aの定時自動実行とは無関係。報告先は直前同一作業IDのreports/06を継承。ROADMAP/AGENTSの品質基準は変更しない。

## 固定入力・先行成果
- 最新main ROADMAP.md blob `b3a1a39d59cd57e4d52e907b6626000686d5cce9`、AGENTS.md blob `3a578310a7f6fc07cdf5ee6b47908510b52784bb`。
- 前回原因再現の手動報告：`research/coordination/reports/06/20261214-1925-P01-B-01-sampled-clock-diagnostic-handoff.md`、blob `10547f466ba001992eb1678261f28f0d36becca6`。前Cのブラウザ独立期待列テスト `research/coordination/reports/06/20261214-1910-C-P01-B-01-browser-mixed-oracle-handoff.md`、blob `f99ee39ff82590f093ba05b839903807f978b841`。DからAへの19:15補完報告 blob `2e2223732bbd34372baf2c05506dc1781e3df6b7`。
- 入力 work/ddr commit `311988f3852d752fcea4152839007914e1a4b590`。既存 `features/ddr/session.mjs` blob `f558900ac0f383e84166cf79f156382424dc3e76`。ローカル復元した実コードに対し `git hash-object` でこのblobと一致を実確認。
- 既存main `index.html` の判定・GOOD境界、score=PERFECT 1000、MISSによるcomboリセット等の仕様は固定。理想時刻に入力されたという仮定を、後からサンプルされた実入力イベントに混同しない。

## 今回の新規コードと実検査
- **新規実コード1ファイル：** `tests/features/ddr/sampled-deadline-contract.test.mjs`。出力 work/ddr commit **`cc7216f1fd31b2bb35f8640f11f67db6a688e6e1`**、ファイル blob **`5371d0a8fc245cde2355d5fb9ecc087daabe08b5`**。GitHubから再取得して blob 一致を確認。既存ファイルとmainの製品コードは無変更。[skip ci]、Actions手動実行なし。
- 実コマンド（Node v22.16.0）：`node --test tests/features/ddr/sampled-deadline-contract.test.mjs`。**tests 136 / PASS 136 / FAIL 0 / exit 0**、duration約1.65秒。テストstdoutはこの記録の数値と照合。
- **135ケース**：3曲×5難易度×3サンプル周期（6ms,10ms,16.6667ms）×3相位（0,1/3,2/3）。全ノーツの独立した予定時刻を chart + 元のGOOD期限から固定し、実際に観測するサンプル時刻を個別に計算。MISSは「締切より厳密に後の最初の観測」、HITは「予定時刻以降の最初の観測」とする。各観測バッチで期限超過MISSを先に確定、続いてHITを発生。各バッチのイベントID/レーン/判定、累計score/combo/maxCombo、および全ノーツの最終分布を、`session.snapshot()` **由来でない**独立期待値と一致照合。
- **136番目**：150 BPM最高難易度で6msサンプルの最終combo2、10msサンプルのcombo1がどちらも得点176000/maxCombo3で成立。**入力発生時刻が異なるためコンボ結果が異なることを再現**。理想時刻のHITとサンプル時刻のHITは同一実入力ではない。以前の「理想時刻列とブラウザ列の不一致」は、この入力時刻差を無視した比較であり、これだけで製品コードの欠陥と断定してはいけない。
- この135+1検査は**決定論的擬似時計のセッション検査**であって、実AudioContext/物理キー/ゲームパッド/実VRM/実ゲーム公開URLの合格ではない。サンプル時刻順が製品側で承認された正式な同時イベント契約であることも独立認証前。

## 具体的な未完了・Aへの引継ぎ
1. Aはこの `work/ddr@cc7216f` のテストと本記録を取得。先行D→A報告と作業ID `P01-B-01 / F-DDR` の同一枝・ファイル範囲を突合し、Aの品質判断を固定する。以前の「nominal順14/15」を合格と捏造せず、「入力発生時刻の前提不一致」を明示する。
2. 次B→C→Dでは既存 `tests/features/ddr/c-browser-mixed-oracle.py` の実AudioContext入力バッチで「実キーダウン時刻・MISS期限・発生イベントID」の独立原本ログを記録し、136ケースと比較。特に150BPM最高難易度の最初の差異を、時計観測と個別入力イベントIDまで固定。元コードを書き換える前に再現・欠陥/測定差を区別。
3. 続けて既存の仕様に基づく offset変更、キー/タッチ/ゲームパッド、同時押し、pause/resume、32件超、音声時計、既存main比較と全15譜面、全ノーツの実ブラウザ試験を未完了から再開。既存合格済みケースを理由なく繰り返さず、不合格があれば許可済みwork/ddrで局所修正し再試験。
4. 制作者以外の独立検証10、および別実行の監査11が必要。実製品main統合・VRM連動・正式公開は未承認。次の正式受渡しは必ずA→B→C→D→Aで固定した入力SHA・出力SHAを使う。自動タスクcompletedと作業PASSを混同せず、次担当は作業成果・引継ぎ資料を新規GitHub保存/再取得する。

**局所検査：PASS 136/136。製品総合：UNVERIFIED。自動実行の復旧：未確認。** ロードマップ、合格閾値、既存成果、index.html、avatar.js、課金制約、VLOID/ビトアスを変更していない。
