# D/10｜P01-B-01 / F-DDR 独立検証・隔離修正・A引継ぎ
2026-12-14 JST。手動実行。定時実行成果ではない。次担当A/01のみ（最新ユーザー指示 D→A）。11の独立監査は別実行。P01-B-01全体は未完了。
## 固定入力と範囲
検査開始main 7bc5e026f83878b0fd57c32cf59114a816cd401e、保存前main 75d0a16dff288545415f8cf408f804a891a23fe4。ROADMAP b3a1a39d59cd57e4d52e907b6626000686d5cce9（P01〜P12 5項目、指定訂正31de9e16a18d8e1dfe3f6ae1121e2a9a647d75d3でも取得）、AGENTS、03-roadmap bde402a241678a071fc9dbc51d29de7c7e3f1df1、追加要求9fafbba3d35140696a1089c922fa82e6d93fbd5d、評価契約e7144fcb81c8cc4672db199cb796cf0c71519d41、guard ef7971c5aba6deba00c2a7e37e0a03fa43fadb5c、evidence 4fb50c07b2d0d3ab405a1458f779660d2a963cf8。Aの17:30割当f71a0fe2d8ec2bd97c8a94efb449c5f190572040、17:32補足8494f984d712ac59bd55fb3a86440e7531ab9204。既存B R-001/002、C R-003、Cの定時履歴、既存tests/browser.mjs、03-01ゲート（元StepMania/StepFever/PULSEGRIDの既存実行記録）を参照。上流コードの再実行なし。C定時結果は接続確認のみ、新規固定C成果未確認。AのP01-B-01割当を進めたところBの新規試作を取得した。B/08報告 research/coordination/reports/08/20261214-1750-P01-B-01-F-DDR-execution.md blob 3f5455123722525e6294591bf9df293b7df508f9 を保存直前に再取得し、試作の実作者BとCへの残件を確認。Cが実装したと偽らない。Dは未完了のavatar接続候補を引き継ぐ。
初期work/ddr 0e4d83a5634084b59c16fd80d42daa0953eff9ae、index.html 9c0c5d6de1b8126b52717c70cac5c448ef231446、avatar.js 7949e7015e05effa81d2389e40258622e0737e64。許可済みwork/ddr features/ddr・tests/features/ddrの新規専用ファイル、reports/10のみ。03研究の床貫通FAIL・独立真値UNVERIFIED維持。
## 実行1：既存製品コード
GitHub取得の元index.html実インラインJSをV8で実行（DOM、canvas、AudioContext、rAFスタブ）。15譜面で件数・時刻順・重複、全成功・全MISS・混合・停止再開、描画遅延後のMISS→成功順を検査。135中120通過/15不合格。15/15で期限切れノーツをrenderまで放置し、pressが新規成功を処理した後にrenderが旧MISSを処理してコンボ0（期待1）。得点1000・成功1・MISS1。期限処理をpress直前へ挿入したメモリ上修正候補は135/135。製品は変更せず。最初の検査ファイル書込は枝更新による409競合のため保存せず、枝再取得で新試作の同一欠陥を再検査。
## 実行2：B固定試作の独立再検査
work/ddr c65a5b89001fcae9b0ccb54f3eb5cae1c6f4e418、features/ddr/session.mjs f558900ac0f383e84166cf79f156382424dc3e76、tests/features/ddr/session.test.mjs f04363d105aaaaddf228138405642b38d8e30a28。tick/expireをpressより先に行う。Bの73テストを実コードとV8で実行（Node test/assertの同期スタブを使用、Node CLI未実行）。初回はD検査器notEqual不足1件、補完後73/73。独立追加15譜面で遅延MISS後の成功コンボ1を15/15確認。B自身のNode v22.16.0 73/73は別の証拠。
## 実行3：既存avatarインターフェース不適合と隔離修正
Bが指摘した連携残件を実コードで再現。sessionがidに0始まりノーツ番号、avatar.jsの実消費ループがseen=0でe.id<=seenを棄却。各譜面の先頭2成功で15/15が2件中1件のみ消費（計30件中15欠落）。直結FAIL。ノーツ番号保持と1始まり単調イベント連番を分離した隔離候補では30/30消費、段階配信で二重消費なし。独立検査・候補実験30テスト全通過（FAIL再現確認を含む）。
さらに新規avatar-state.mjsを作成：実sessionの全append-only eventsを基準に連番を付け、直近32件へ切り詰め、state/time/lead/bpm/roundを元stepDriveState契約へ変換。D自身の修正候補。15譜面全2196ノーツを順に成功させ実avatar消費ループへ毎回2度渡して重複0、全2196イベント消費。32件窓・pause/resume時刻・新roundのid再開始・同時刻逆順ノーツの連番を確認。追加16テスト16/16。1フレームに32超イベントが到来する既存窓の取りこぼしは未検証/残件。D自己修正の独立PASSは未承認。
## 固定成果と再現
work/ddr 出力 7f3dbf01f7d15e6840d6b3ec0bc769c6f17067f3、途中0af5d8b0882a29e9882dcecb4a363450ff51b2a5、8534a3f9aec4025872e6fd7ff2983c31a7466779。固定版を再取得済み。
features/ddr/avatar-state.mjs 7f17de1849957986bdb1e9015306d8d29a48ff77
tests/features/ddr/avatar-state.test.mjs 6fca0e3e64c007cd967beef2ca02f67d4b58b737
tests/features/ddr/d-independent-avatar-events.test.mjs e53f1399e2c2ecf85d60ffe5e0113e5e4438f723
Node環境で当該commitをcheckout後 node --test tests/features/ddr/session.test.mjs tests/features/ddr/d-independent-avatar-events.test.mjs tests/features/ddr/avatar-state.test.mjs 。DはV8で73+30+16=119検査を実行、最終119/119（欠陥再現・D自己試験を含む）。実ブラウザ、実音声、全身映像、物理遅延/FPSは未測定。実コード・テスト以外の素材取得なし、既存コード権利を継承、第三者ソース新規転載なし。Bの既存2ファイルと本体は変更なし。保存時の枝HEAD 747358b98e8a8d470aebdaa500081da6275e02f8。
## Aへ渡す残件・依存・所有
完了部分：B試作73件の独立実行、旧MISS順序の15譜面再現/試作改善確認、avatarイベント欠落の15譜面再現、隔離変換と46追加検査の固定。P01-B-01全体UNVERIFIED、元製品の旧欠陥FAIL維持。Aが次担当へDの3新規ファイルを引継ぎ、D未関与者に候補の独立再検査（10と11別実行）を割当。C側残件：実ブラウザ隔離デモに音声時計・実キー/タッチ/ゲームパッド・offset・停止再開・sessionとavatarを接続し15譜面を実測、長時間/32件超バースト・round/seen・映像/同期/回帰を検査。不合格なら修正し同条件再検査。main製品統合・正式公開禁止。工程/合格条件は変更なし。追加課金・Codex・有料API・Actions追加起動なし。[skip ci]。D→Aの固定記録でありBへの直接引継ぎなし。
