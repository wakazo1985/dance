# A→B 正式作業割当：工程01 全機能の公開ソース確保
2026-12-14 JST、ユーザー指示による手動A実行。22:00定時枠の成功ではない。
現行ロードマップ blob 47b4c7bb069f37cc02bcd2bc769f8e82c8b90ae6。旧指示流用禁止。B/C/Dの役割は同一。
正式D→A入力：research/coordination/reports/06/20261214-1915-D-P01-B-01-to-A.md blob 2e2223732bbd34372baf2c05506dc1781e3df6b7。旧作業指示は復活させず、150BPM最高難易度combo期待1/実2、理想比較14/15、独立未検証を技術証拠として維持。21:15 Dの新規送達は未確認。B/Cを直接入力にしない。
22:00 A run 1c01a1f8-b988-832e-b813-b7be0b3daf66、22:02:16.895開始、22:02:29.536終了、必須成果未達。B/C/Dの前回結果も作業・送達未達。設定4本有効・Ultra。実行基盤の原因未特定。新たな無根拠設定変更なし。
## 01-01/07/08 要求対照・不足
現行03〜16の作業項目を自動抽出した187行の初回対照表。設計・統合・検証等の管理項目も含むため、これを純粋な機能数とは呼ばない。各行の候補は機能群単位であり、関数単位の実証未完。判定は全行UNVERIFIED（証拠未照合であって既存成果の否定ではない）。合格率は算出しない。01/02は収集・採用の管理工程。
|ID|要求/作業|候補（未採用）|状態|不足証拠|
|---|---|---|---|---|
|03-01|本体とAIダンス接続|既存要求・評価契約・StepFever・Beat Bricks Live|UNVERIFIED|公開ソース間の実接続・入出力契約|
|03-02|共通時間管理|既存要求・評価契約・StepFever・Beat Bricks Live|UNVERIFIED|公開ソース間の実接続・入出力契約|
|03-03|タイトル・プレイ・結果画面|既存要求・評価契約・StepFever・Beat Bricks Live|UNVERIFIED|公開ソース間の実接続・入出力契約|
|03-04|ノーツ・判定・採点・難易度|既存要求・評価契約・StepFever・Beat Bricks Live|UNVERIFIED|公開ソース間の実接続・入出力契約|
|03-05|AI入力出力・状態遷移|既存要求・評価契約・StepFever・Beat Bricks Live|UNVERIFIED|公開ソース間の実接続・入出力契約|
|03-06|VRM骨格接続|既存要求・評価契約・StepFever・Beat Bricks Live|UNVERIFIED|公開ソース間の実接続・入出力契約|
|03-07|待機・成功・MISS・復帰|既存要求・評価契約・StepFever・Beat Bricks Live|UNVERIFIED|公開ソース間の実接続・入出力契約|
|03-08|楽曲追加・譜面生成|既存要求・評価契約・StepFever・Beat Bricks Live|UNVERIFIED|公開ソース間の実接続・入出力契約|
|03-09|カメラ・背景動画・SE|既存要求・評価契約・StepFever・Beat Bricks Live|UNVERIFIED|公開ソース間の実接続・入出力契約|
|03-10|キャラ登録・保存|既存要求・評価契約・StepFever・Beat Bricks Live|UNVERIFIED|公開ソース間の実接続・入出力契約|
|03-11|移植先・変更箇所|既存要求・評価契約・StepFever・Beat Bricks Live|UNVERIFIED|公開ソース間の実接続・入出力契約|
|03-12|検証方法・既存合格条件の対応|既存要求・評価契約・StepFever・Beat Bricks Live|UNVERIFIED|公開ソース間の実接続・入出力契約|
|04-01|ゲーム本体構築|StepFever・Beat Bricks Live・ONNX Runtime Web・three-vrm・Web Audio・Playwright|UNVERIFIED|モデル実物・固定依存・構築/接続/試験実行ログ|
|04-02|AIダンスソース構築|StepFever・Beat Bricks Live・ONNX Runtime Web・three-vrm・Web Audio・Playwright|UNVERIFIED|モデル実物・固定依存・構築/接続/試験実行ログ|
|04-03|AIモデル取得・読み込み|StepFever・Beat Bricks Live・ONNX Runtime Web・three-vrm・Web Audio・Playwright|UNVERIFIED|モデル実物・固定依存・構築/接続/試験実行ログ|
|04-04|three-vrm表示基盤|StepFever・Beat Bricks Live・ONNX Runtime Web・three-vrm・Web Audio・Playwright|UNVERIFIED|モデル実物・固定依存・構築/接続/試験実行ログ|
|04-05|WebGPU/WASM推論|StepFever・Beat Bricks Live・ONNX Runtime Web・three-vrm・Web Audio・Playwright|UNVERIFIED|モデル実物・固定依存・構築/接続/試験実行ログ|
|04-06|音声・入力基盤|StepFever・Beat Bricks Live・ONNX Runtime Web・three-vrm・Web Audio・Playwright|UNVERIFIED|モデル実物・固定依存・構築/接続/試験実行ログ|
|04-07|接続インターフェース|StepFever・Beat Bricks Live・ONNX Runtime Web・three-vrm・Web Audio・Playwright|UNVERIFIED|モデル実物・固定依存・構築/接続/試験実行ログ|
|04-08|エラー・時間・動作ログ|StepFever・Beat Bricks Live・ONNX Runtime Web・three-vrm・Web Audio・Playwright|UNVERIFIED|モデル実物・固定依存・構築/接続/試験実行ログ|
|04-09|テスト環境|StepFever・Beat Bricks Live・ONNX Runtime Web・three-vrm・Web Audio・Playwright|UNVERIFIED|モデル実物・固定依存・構築/接続/試験実行ログ|
|04-10|単体・接続動作確認|StepFever・Beat Bricks Live・ONNX Runtime Web・three-vrm・Web Audio・Playwright|UNVERIFIED|モデル実物・固定依存・構築/接続/試験実行ログ|
|05-01|4レーン画面|StepFever engine.ts/Conductor/AudioPlayer・StepMania Player.cpp・4koneko・PULSEGRID|UNVERIFIED|全入力方式・15譜面の実証、既存Dの150 BPM combo差異|
|05-02|矢印・ノーツ生成移動|StepFever engine.ts/Conductor/AudioPlayer・StepMania Player.cpp・4koneko・PULSEGRID|UNVERIFIED|全入力方式・15譜面の実証、既存Dの150 BPM combo差異|
|05-03|楽曲譜面同期|StepFever engine.ts/Conductor/AudioPlayer・StepMania Player.cpp・4koneko・PULSEGRID|UNVERIFIED|全入力方式・15譜面の実証、既存Dの150 BPM combo差異|
|05-04|判定ライン・入力受付|StepFever engine.ts/Conductor/AudioPlayer・StepMania Player.cpp・4koneko・PULSEGRID|UNVERIFIED|全入力方式・15譜面の実証、既存Dの150 BPM combo差異|
|05-05|PERFECT/GREAT/GOOD/MISS判定|StepFever engine.ts/Conductor/AudioPlayer・StepMania Player.cpp・4koneko・PULSEGRID|UNVERIFIED|全入力方式・15譜面の実証、既存Dの150 BPM combo差異|
|05-06|スコア|StepFever engine.ts/Conductor/AudioPlayer・StepMania Player.cpp・4koneko・PULSEGRID|UNVERIFIED|全入力方式・15譜面の実証、既存Dの150 BPM combo差異|
|05-07|コンボ・精度|StepFever engine.ts/Conductor/AudioPlayer・StepMania Player.cpp・4koneko・PULSEGRID|UNVERIFIED|全入力方式・15譜面の実証、既存Dの150 BPM combo差異|
|05-08|5難易度|StepFever engine.ts/Conductor/AudioPlayer・StepMania Player.cpp・4koneko・PULSEGRID|UNVERIFIED|全入力方式・15譜面の実証、既存Dの150 BPM combo差異|
|05-09|同時押し・ホールド|StepFever engine.ts/Conductor/AudioPlayer・StepMania Player.cpp・4koneko・PULSEGRID|UNVERIFIED|全入力方式・15譜面の実証、既存Dの150 BPM combo差異|
|05-10|方向キー・D/F/J/K|StepFever engine.ts/Conductor/AudioPlayer・StepMania Player.cpp・4koneko・PULSEGRID|UNVERIFIED|全入力方式・15譜面の実証、既存Dの150 BPM combo差異|
|05-11|ゲームパッド・タッチ|StepFever engine.ts/Conductor/AudioPlayer・StepMania Player.cpp・4koneko・PULSEGRID|UNVERIFIED|全入力方式・15譜面の実証、既存Dの150 BPM combo差異|
|05-12|入力補正|StepFever engine.ts/Conductor/AudioPlayer・StepMania Player.cpp・4koneko・PULSEGRID|UNVERIFIED|全入力方式・15譜面の実証、既存Dの150 BPM combo差異|
|05-13|停止・再開・終了|StepFever engine.ts/Conductor/AudioPlayer・StepMania Player.cpp・4koneko・PULSEGRID|UNVERIFIED|全入力方式・15譜面の実証、既存Dの150 BPM combo差異|
|05-14|リザルト|StepFever engine.ts/Conductor/AudioPlayer・StepMania Player.cpp・4koneko・PULSEGRID|UNVERIFIED|全入力方式・15譜面の実証、既存Dの150 BPM combo差異|
|05-15|本体単体検証|StepFever engine.ts/Conductor/AudioPlayer・StepMania Player.cpp・4koneko・PULSEGRID|UNVERIFIED|全入力方式・15譜面の実証、既存Dの150 BPM combo差異|
|06-01|VRM読込|three-vrm VRMHumanoid/dnd.html・VRMA loader・V-Sekai・Dexie.js|UNVERIFIED|2種のモデル実物/権利、登録・永続保存・切替実行|
|06-02|VRM0.x/1.0|three-vrm VRMHumanoid/dnd.html・VRMA loader・V-Sekai・Dexie.js|UNVERIFIED|2種のモデル実物/権利、登録・永続保存・切替実行|
|06-03|全身表示|three-vrm VRMHumanoid/dnd.html・VRMA loader・V-Sekai・Dexie.js|UNVERIFIED|2種のモデル実物/権利、登録・永続保存・切替実行|
|06-04|骨格取得・正規化|three-vrm VRMHumanoid/dnd.html・VRMA loader・V-Sekai・Dexie.js|UNVERIFIED|2種のモデル実物/権利、登録・永続保存・切替実行|
|06-05|AI骨格対応|three-vrm VRMHumanoid/dnd.html・VRMA loader・V-Sekai・Dexie.js|UNVERIFIED|2種のモデル実物/権利、登録・永続保存・切替実行|
|06-06|骨長体格補正|three-vrm VRMHumanoid/dnd.html・VRMA loader・V-Sekai・Dexie.js|UNVERIFIED|2種のモデル実物/権利、登録・永続保存・切替実行|
|06-07|表情・視線・揺れ物|three-vrm VRMHumanoid/dnd.html・VRMA loader・V-Sekai・Dexie.js|UNVERIFIED|2種のモデル実物/権利、登録・永続保存・切替実行|
|06-08|照明・影・床|three-vrm VRMHumanoid/dnd.html・VRMA loader・V-Sekai・Dexie.js|UNVERIFIED|2種のモデル実物/権利、登録・永続保存・切替実行|
|06-09|モデル差替え|three-vrm VRMHumanoid/dnd.html・VRMA loader・V-Sekai・Dexie.js|UNVERIFIED|2種のモデル実物/権利、登録・永続保存・切替実行|
|06-10|複数登録・選択|three-vrm VRMHumanoid/dnd.html・VRMA loader・V-Sekai・Dexie.js|UNVERIFIED|2種のモデル実物/権利、登録・永続保存・切替実行|
|06-11|プレビュー・保存|three-vrm VRMHumanoid/dnd.html・VRMA loader・V-Sekai・Dexie.js|UNVERIFIED|2種のモデル実物/権利、登録・永続保存・切替実行|
|06-12|モデル別動作検証|three-vrm VRMHumanoid/dnd.html・VRMA loader・V-Sekai・Dexie.js|UNVERIFIED|2種のモデル実物/権利、登録・永続保存・切替実行|
|07-01|MotionBricks実推論|Beat Bricks Live worker.js/motionbricks.js/app.js・MotionBricks・Motion Matching・CMU・open-vrma・Step2Motion・GroundLink|UNVERIFIED|モデル/依存の固定実取得、独立支点/滑走意図、床貫通82フレーム等の未達|
|07-02|Beat Bricks Live処理活用|Beat Bricks Live worker.js/motionbricks.js/app.js・MotionBricks・Motion Matching・CMU・open-vrma・Step2Motion・GroundLink|UNVERIFIED|モデル/依存の固定実取得、独立支点/滑走意図、床貫通82フレーム等の未達|
|07-03|全身生成|Beat Bricks Live worker.js/motionbricks.js/app.js・MotionBricks・Motion Matching・CMU・open-vrma・Step2Motion・GroundLink|UNVERIFIED|モデル/依存の固定実取得、独立支点/滑走意図、床貫通82フレーム等の未達|
|07-04|連続合成|Beat Bricks Live worker.js/motionbricks.js/app.js・MotionBricks・Motion Matching・CMU・open-vrma・Step2Motion・GroundLink|UNVERIFIED|モデル/依存の固定実取得、独立支点/滑走意図、床貫通82フレーム等の未達|
|07-05|既定12種類以上|Beat Bricks Live worker.js/motionbricks.js/app.js・MotionBricks・Motion Matching・CMU・open-vrma・Step2Motion・GroundLink|UNVERIFIED|モデル/依存の固定実取得、独立支点/滑走意図、床貫通82フレーム等の未達|
|07-06|BPM動作速度|Beat Bricks Live worker.js/motionbricks.js/app.js・MotionBricks・Motion Matching・CMU・open-vrma・Step2Motion・GroundLink|UNVERIFIED|モデル/依存の固定実取得、独立支点/滑走意図、床貫通82フレーム等の未達|
|07-07|両足ステップ|Beat Bricks Live worker.js/motionbricks.js/app.js・MotionBricks・Motion Matching・CMU・open-vrma・Step2Motion・GroundLink|UNVERIFIED|モデル/依存の固定実取得、独立支点/滑走意図、床貫通82フレーム等の未達|
|07-08|膝・股関節・骨盤連動|Beat Bricks Live worker.js/motionbricks.js/app.js・MotionBricks・Motion Matching・CMU・open-vrma・Step2Motion・GroundLink|UNVERIFIED|モデル/依存の固定実取得、独立支点/滑走意図、床貫通82フレーム等の未達|
|07-09|腕・肩・胸・頭部連動|Beat Bricks Live worker.js/motionbricks.js/app.js・MotionBricks・Motion Matching・CMU・open-vrma・Step2Motion・GroundLink|UNVERIFIED|モデル/依存の固定実取得、独立支点/滑走意図、床貫通82フレーム等の未達|
|07-10|左右支持足判定|Beat Bricks Live worker.js/motionbricks.js/app.js・MotionBricks・Motion Matching・CMU・open-vrma・Step2Motion・GroundLink|UNVERIFIED|モデル/依存の固定実取得、独立支点/滑走意図、床貫通82フレーム等の未達|
|07-11|足接地固定|Beat Bricks Live worker.js/motionbricks.js/app.js・MotionBricks・Motion Matching・CMU・open-vrma・Step2Motion・GroundLink|UNVERIFIED|モデル/依存の固定実取得、独立支点/滑走意図、床貫通82フレーム等の未達|
|07-12|足滑り・床貫通防止|Beat Bricks Live worker.js/motionbricks.js/app.js・MotionBricks・Motion Matching・CMU・open-vrma・Step2Motion・GroundLink|UNVERIFIED|モデル/依存の固定実取得、独立支点/滑走意図、床貫通82フレーム等の未達|
|07-13|重心・バランス|Beat Bricks Live worker.js/motionbricks.js/app.js・MotionBricks・Motion Matching・CMU・open-vrma・Step2Motion・GroundLink|UNVERIFIED|モデル/依存の固定実取得、独立支点/滑走意図、床貫通82フレーム等の未達|
|07-14|ジャンプ着地|Beat Bricks Live worker.js/motionbricks.js/app.js・MotionBricks・Motion Matching・CMU・open-vrma・Step2Motion・GroundLink|UNVERIFIED|モデル/依存の固定実取得、独立支点/滑走意図、床貫通82フレーム等の未達|
|07-15|自然な遷移|Beat Bricks Live worker.js/motionbricks.js/app.js・MotionBricks・Motion Matching・CMU・open-vrma・Step2Motion・GroundLink|UNVERIFIED|モデル/依存の固定実取得、独立支点/滑走意図、床貫通82フレーム等の未達|
|07-16|実モーション比較|Beat Bricks Live worker.js/motionbricks.js/app.js・MotionBricks・Motion Matching・CMU・open-vrma・Step2Motion・GroundLink|UNVERIFIED|モデル/依存の固定実取得、独立支点/滑走意図、床貫通82フレーム等の未達|
|07-17|不自然動作修正再検証|Beat Bricks Live worker.js/motionbricks.js/app.js・MotionBricks・Motion Matching・CMU・open-vrma・Step2Motion・GroundLink|UNVERIFIED|モデル/依存の固定実取得、独立支点/滑走意図、床貫通82フレーム等の未達|
|08-01|開始前両足リズム|Beat Bricks Live Dancer/transition/worker・StepMania DancingCharacters・StepFever|UNVERIFIED|共通時計・入力イベント・MISS中断・停止・同時押しの組合せ試験|
|08-02|カウントダウン|Beat Bricks Live Dancer/transition/worker・StepMania DancingCharacters・StepFever|UNVERIFIED|共通時計・入力イベント・MISS中断・停止・同時押しの組合せ試験|
|08-03|成功入力時リアルタイム生成|Beat Bricks Live Dancer/transition/worker・StepMania DancingCharacters・StepFever|UNVERIFIED|共通時計・入力イベント・MISS中断・停止・同時押しの組合せ試験|
|08-04|方向別振付|Beat Bricks Live Dancer/transition/worker・StepMania DancingCharacters・StepFever|UNVERIFIED|共通時計・入力イベント・MISS中断・停止・同時押しの組合せ試験|
|08-05|コンボ振付変化|Beat Bricks Live Dancer/transition/worker・StepMania DancingCharacters・StepFever|UNVERIFIED|共通時計・入力イベント・MISS中断・停止・同時押しの組合せ試験|
|08-06|同時押し全身動作|Beat Bricks Live Dancer/transition/worker・StepMania DancingCharacters・StepFever|UNVERIFIED|共通時計・入力イベント・MISS中断・停止・同時押しの組合せ試験|
|08-07|連続入力接続|Beat Bricks Live Dancer/transition/worker・StepMania DancingCharacters・StepFever|UNVERIFIED|共通時計・入力イベント・MISS中断・停止・同時押しの組合せ試験|
|08-08|MISS成功振付中断|Beat Bricks Live Dancer/transition/worker・StepMania DancingCharacters・StepFever|UNVERIFIED|共通時計・入力イベント・MISS中断・停止・同時押しの組合せ試験|
|08-09|MISS後待機|Beat Bricks Live Dancer/transition/worker・StepMania DancingCharacters・StepFever|UNVERIFIED|共通時計・入力イベント・MISS中断・停止・同時押しの組合せ試験|
|08-10|次成功で復帰|Beat Bricks Live Dancer/transition/worker・StepMania DancingCharacters・StepFever|UNVERIFIED|共通時計・入力イベント・MISS中断・停止・同時押しの組合せ試験|
|08-11|停止時動作停止|Beat Bricks Live Dancer/transition/worker・StepMania DancingCharacters・StepFever|UNVERIFIED|共通時計・入力イベント・MISS中断・停止・同時押しの組合せ試験|
|08-12|楽曲終了動作|Beat Bricks Live Dancer/transition/worker・StepMania DancingCharacters・StepFever|UNVERIFIED|共通時計・入力イベント・MISS中断・停止・同時押しの組合せ試験|
|08-13|音楽入力ダンス同期|Beat Bricks Live Dancer/transition/worker・StepMania DancingCharacters・StepFever|UNVERIFIED|共通時計・入力イベント・MISS中断・停止・同時押しの組合せ試験|
|09-01|既存3曲維持|PULSEGRID audio.js/chart.js・Rhythm-Forge・CaYaRhythmGame・Essentia.js・Meyda・Dexie.js|UNVERIFIED|持込実音源→5難易度の譜面生成・保存・再生の実コード/権利/実行|
|09-02|持込音源追加|PULSEGRID audio.js/chart.js・Rhythm-Forge・CaYaRhythmGame・Essentia.js・Meyda・Dexie.js|UNVERIFIED|持込実音源→5難易度の譜面生成・保存・再生の実コード/権利/実行|
|09-03|読込デコード|PULSEGRID audio.js/chart.js・Rhythm-Forge・CaYaRhythmGame・Essentia.js・Meyda・Dexie.js|UNVERIFIED|持込実音源→5難易度の譜面生成・保存・再生の実コード/権利/実行|
|09-04|BPM解析|PULSEGRID audio.js/chart.js・Rhythm-Forge・CaYaRhythmGame・Essentia.js・Meyda・Dexie.js|UNVERIFIED|持込実音源→5難易度の譜面生成・保存・再生の実コード/権利/実行|
|09-05|拍小節構造解析|PULSEGRID audio.js/chart.js・Rhythm-Forge・CaYaRhythmGame・Essentia.js・Meyda・Dexie.js|UNVERIFIED|持込実音源→5難易度の譜面生成・保存・再生の実コード/権利/実行|
|09-06|ノーツ自動生成|PULSEGRID audio.js/chart.js・Rhythm-Forge・CaYaRhythmGame・Essentia.js・Meyda・Dexie.js|UNVERIFIED|持込実音源→5難易度の譜面生成・保存・再生の実コード/権利/実行|
|09-07|4レーン配置|PULSEGRID audio.js/chart.js・Rhythm-Forge・CaYaRhythmGame・Essentia.js・Meyda・Dexie.js|UNVERIFIED|持込実音源→5難易度の譜面生成・保存・再生の実コード/権利/実行|
|09-08|5難易度生成|PULSEGRID audio.js/chart.js・Rhythm-Forge・CaYaRhythmGame・Essentia.js・Meyda・Dexie.js|UNVERIFIED|持込実音源→5難易度の譜面生成・保存・再生の実コード/権利/実行|
|09-09|同時押しホールド生成|PULSEGRID audio.js/chart.js・Rhythm-Forge・CaYaRhythmGame・Essentia.js・Meyda・Dexie.js|UNVERIFIED|持込実音源→5難易度の譜面生成・保存・再生の実コード/権利/実行|
|09-10|BPM開始位置補正|PULSEGRID audio.js/chart.js・Rhythm-Forge・CaYaRhythmGame・Essentia.js・Meyda・Dexie.js|UNVERIFIED|持込実音源→5難易度の譜面生成・保存・再生の実コード/権利/実行|
|09-11|曲譜面保存|PULSEGRID audio.js/chart.js・Rhythm-Forge・CaYaRhythmGame・Essentia.js・Meyda・Dexie.js|UNVERIFIED|持込実音源→5難易度の譜面生成・保存・再生の実コード/権利/実行|
|09-12|選択削除再登録|PULSEGRID audio.js/chart.js・Rhythm-Forge・CaYaRhythmGame・Essentia.js・Meyda・Dexie.js|UNVERIFIED|持込実音源→5難易度の譜面生成・保存・再生の実コード/権利/実行|
|09-13|生成譜面実プレイ|PULSEGRID audio.js/chart.js・Rhythm-Forge・CaYaRhythmGame・Essentia.js・Meyda・Dexie.js|UNVERIFIED|持込実音源→5難易度の譜面生成・保存・再生の実コード/権利/実行|
|10-01|タイトル|StepFever UI・Phaser・Dexie.js|UNVERIFIED|全画面・状態・操作・既存ゲーム接続の公開コード/実行|
|10-02|開始メニュー|StepFever UI・Phaser・Dexie.js|UNVERIFIED|全画面・状態・操作・既存ゲーム接続の公開コード/実行|
|10-03|楽曲選択|StepFever UI・Phaser・Dexie.js|UNVERIFIED|全画面・状態・操作・既存ゲーム接続の公開コード/実行|
|10-04|難易度選択|StepFever UI・Phaser・Dexie.js|UNVERIFIED|全画面・状態・操作・既存ゲーム接続の公開コード/実行|
|10-05|キャラ選択|StepFever UI・Phaser・Dexie.js|UNVERIFIED|全画面・状態・操作・既存ゲーム接続の公開コード/実行|
|10-06|背景演出設定|StepFever UI・Phaser・Dexie.js|UNVERIFIED|全画面・状態・操作・既存ゲーム接続の公開コード/実行|
|10-07|音量入力補正設定|StepFever UI・Phaser・Dexie.js|UNVERIFIED|全画面・状態・操作・既存ゲーム接続の公開コード/実行|
|10-08|ロード画面|StepFever UI・Phaser・Dexie.js|UNVERIFIED|全画面・状態・操作・既存ゲーム接続の公開コード/実行|
|10-09|プレイHUD|StepFever UI・Phaser・Dexie.js|UNVERIFIED|全画面・状態・操作・既存ゲーム接続の公開コード/実行|
|10-10|得点コンボ判定表示|StepFever UI・Phaser・Dexie.js|UNVERIFIED|全画面・状態・操作・既存ゲーム接続の公開コード/実行|
|10-11|停止メニュー|StepFever UI・Phaser・Dexie.js|UNVERIFIED|全画面・状態・操作・既存ゲーム接続の公開コード/実行|
|10-12|リザルト|StepFever UI・Phaser・Dexie.js|UNVERIFIED|全画面・状態・操作・既存ゲーム接続の公開コード/実行|
|10-13|タイトル復帰|StepFever UI・Phaser・Dexie.js|UNVERIFIED|全画面・状態・操作・既存ゲーム接続の公開コード/実行|
|10-14|エラー復帰|StepFever UI・Phaser・Dexie.js|UNVERIFIED|全画面・状態・操作・既存ゲーム接続の公開コード/実行|
|10-15|全画面デザイン操作検証|StepFever UI・Phaser・Dexie.js|UNVERIFIED|全画面・状態・操作・既存ゲーム接続の公開コード/実行|
|11-01|公開カメラライブラリ|camera-controls CameraControls.ts・three.js VideoTexture|UNVERIFIED|固定依存・動画再生/同期・全身構図/視認性・実描画負荷|
|11-02|全身構図|camera-controls CameraControls.ts・three.js VideoTexture|UNVERIFIED|固定依存・動画再生/同期・全身構図/視認性・実描画負荷|
|11-03|正面斜め側面等候補|camera-controls CameraControls.ts・three.js VideoTexture|UNVERIFIED|固定依存・動画再生/同期・全身構図/視認性・実描画負荷|
|11-04|滑らかな移動|camera-controls CameraControls.ts・three.js VideoTexture|UNVERIFIED|固定依存・動画再生/同期・全身構図/視認性・実描画負荷|
|11-05|角度距離ズーム|camera-controls CameraControls.ts・three.js VideoTexture|UNVERIFIED|固定依存・動画再生/同期・全身構図/視認性・実描画負荷|
|11-06|楽曲ダンス演出|camera-controls CameraControls.ts・three.js VideoTexture|UNVERIFIED|固定依存・動画再生/同期・全身構図/視認性・実描画負荷|
|11-07|視認性低下防止|camera-controls CameraControls.ts・three.js VideoTexture|UNVERIFIED|固定依存・動画再生/同期・全身構図/視認性・実描画負荷|
|11-08|背景画像|camera-controls CameraControls.ts・three.js VideoTexture|UNVERIFIED|固定依存・動画再生/同期・全身構図/視認性・実描画負荷|
|11-09|背景動画|camera-controls CameraControls.ts・three.js VideoTexture|UNVERIFIED|固定依存・動画再生/同期・全身構図/視認性・実描画負荷|
|11-10|楽曲同期|camera-controls CameraControls.ts・three.js VideoTexture|UNVERIFIED|固定依存・動画再生/同期・全身構図/視認性・実描画負荷|
|11-11|ループ停止再開|camera-controls CameraControls.ts・three.js VideoTexture|UNVERIFIED|固定依存・動画再生/同期・全身構図/視認性・実描画負荷|
|11-12|ステージ照明影|camera-controls CameraControls.ts・three.js VideoTexture|UNVERIFIED|固定依存・動画再生/同期・全身構図/視認性・実描画負荷|
|11-13|ノーツと全身視認性|camera-controls CameraControls.ts・three.js VideoTexture|UNVERIFIED|固定依存・動画再生/同期・全身構図/視認性・実描画負荷|
|11-14|描画負荷検証|camera-controls CameraControls.ts・three.js VideoTexture|UNVERIFIED|固定依存・動画再生/同期・全身構図/視認性・実描画負荷|
|12-01|利用可能SE素材|howler.js howler.core.js・Web Audio API・利用権確認済みSE|UNVERIFIED|素材実物と権利、入力/判定同期、独立音量と遅延・重複|
|12-02|再生ライブラリ|howler.js howler.core.js・Web Audio API・利用権確認済みSE|UNVERIFIED|素材実物と権利、入力/判定同期、独立音量と遅延・重複|
|12-03|メニュー音|howler.js howler.core.js・Web Audio API・利用権確認済みSE|UNVERIFIED|素材実物と権利、入力/判定同期、独立音量と遅延・重複|
|12-04|決定キャンセル|howler.js howler.core.js・Web Audio API・利用権確認済みSE|UNVERIFIED|素材実物と権利、入力/判定同期、独立音量と遅延・重複|
|12-05|カウントダウン|howler.js howler.core.js・Web Audio API・利用権確認済みSE|UNVERIFIED|素材実物と権利、入力/判定同期、独立音量と遅延・重複|
|12-06|入力判定音|howler.js howler.core.js・Web Audio API・利用権確認済みSE|UNVERIFIED|素材実物と権利、入力/判定同期、独立音量と遅延・重複|
|12-07|コンボ成功MISS|howler.js howler.core.js・Web Audio API・利用権確認済みSE|UNVERIFIED|素材実物と権利、入力/判定同期、独立音量と遅延・重複|
|12-08|終了リザルト|howler.js howler.core.js・Web Audio API・利用権確認済みSE|UNVERIFIED|素材実物と権利、入力/判定同期、独立音量と遅延・重複|
|12-09|楽曲SE独立音量|howler.js howler.core.js・Web Audio API・利用権確認済みSE|UNVERIFIED|素材実物と権利、入力/判定同期、独立音量と遅延・重複|
|12-10|音割れ遅延重複防止|howler.js howler.core.js・Web Audio API・利用権確認済みSE|UNVERIFIED|素材実物と権利、入力/判定同期、独立音量と遅延・重複|
|12-11|同期負荷検証|howler.js howler.core.js・Web Audio API・利用権確認済みSE|UNVERIFIED|素材実物と権利、入力/判定同期、独立音量と遅延・重複|
|13-01|ゲームVRM|上記採用ソース・IndexedDB/Dexie.js|UNVERIFIED|同一環境の接続実証と競合/保存/回帰検査|
|13-02|ダンス入力判定|上記採用ソース・IndexedDB/Dexie.js|UNVERIFIED|同一環境の接続実証と競合/保存/回帰検査|
|13-03|楽曲追加譜面|上記採用ソース・IndexedDB/Dexie.js|UNVERIFIED|同一環境の接続実証と競合/保存/回帰検査|
|13-04|タイトル設定結果|上記採用ソース・IndexedDB/Dexie.js|UNVERIFIED|同一環境の接続実証と競合/保存/回帰検査|
|13-05|カメラ背景照明|上記採用ソース・IndexedDB/Dexie.js|UNVERIFIED|同一環境の接続実証と競合/保存/回帰検査|
|13-06|SE楽曲|上記採用ソース・IndexedDB/Dexie.js|UNVERIFIED|同一環境の接続実証と競合/保存/回帰検査|
|13-07|キャラ切替|上記採用ソース・IndexedDB/Dexie.js|UNVERIFIED|同一環境の接続実証と競合/保存/回帰検査|
|13-08|共通状態|上記採用ソース・IndexedDB/Dexie.js|UNVERIFIED|同一環境の接続実証と競合/保存/回帰検査|
|13-09|競合解消|上記採用ソース・IndexedDB/Dexie.js|UNVERIFIED|同一環境の接続実証と競合/保存/回帰検査|
|13-10|保存読込|上記採用ソース・IndexedDB/Dexie.js|UNVERIFIED|同一環境の接続実証と競合/保存/回帰検査|
|13-11|全機能実プレイ|上記採用ソース・IndexedDB/Dexie.js|UNVERIFIED|同一環境の接続実証と競合/保存/回帰検査|
|13-12|統合不具合修正|上記採用ソース・IndexedDB/Dexie.js|UNVERIFIED|同一環境の接続実証と競合/保存/回帰検査|
|14-01|CPU測定|Performance API・stats.js・ONNX Runtime Web・Worker|UNVERIFIED|実計測、100ms・50ms・30fps下限/60fps目標、描画と物理提示区別|
|14-02|GPU測定|Performance API・stats.js・ONNX Runtime Web・Worker|UNVERIFIED|実計測、100ms・50ms・30fps下限/60fps目標、描画と物理提示区別|
|14-03|メモリ測定|Performance API・stats.js・ONNX Runtime Web・Worker|UNVERIFIED|実計測、100ms・50ms・30fps下限/60fps目標、描画と物理提示区別|
|14-04|AI推論時間|Performance API・stats.js・ONNX Runtime Web・Worker|UNVERIFIED|実計測、100ms・50ms・30fps下限/60fps目標、描画と物理提示区別|
|14-05|入力視覚遅延|Performance API・stats.js・ONNX Runtime Web・Worker|UNVERIFIED|実計測、100ms・50ms・30fps下限/60fps目標、描画と物理提示区別|
|14-06|着拍誤差|Performance API・stats.js・ONNX Runtime Web・Worker|UNVERIFIED|実計測、100ms・50ms・30fps下限/60fps目標、描画と物理提示区別|
|14-07|FPSフレーム時間|Performance API・stats.js・ONNX Runtime Web・Worker|UNVERIFIED|実計測、100ms・50ms・30fps下限/60fps目標、描画と物理提示区別|
|14-08|Worker分離|Performance API・stats.js・ONNX Runtime Web・Worker|UNVERIFIED|実計測、100ms・50ms・30fps下限/60fps目標、描画と物理提示区別|
|14-09|モデル読込キャッシュ|Performance API・stats.js・ONNX Runtime Web・Worker|UNVERIFIED|実計測、100ms・50ms・30fps下限/60fps目標、描画と物理提示区別|
|14-10|3D背景動画最適化|Performance API・stats.js・ONNX Runtime Web・Worker|UNVERIFIED|実計測、100ms・50ms・30fps下限/60fps目標、描画と物理提示区別|
|14-11|重複処理削減|Performance API・stats.js・ONNX Runtime Web・Worker|UNVERIFIED|実計測、100ms・50ms・30fps下限/60fps目標、描画と物理提示区別|
|14-12|メモリリーク修正|Performance API・stats.js・ONNX Runtime Web・Worker|UNVERIFIED|実計測、100ms・50ms・30fps下限/60fps目標、描画と物理提示区別|
|14-13|長時間安定性|Performance API・stats.js・ONNX Runtime Web・Worker|UNVERIFIED|実計測、100ms・50ms・30fps下限/60fps目標、描画と物理提示区別|
|14-14|全機能回帰|Performance API・stats.js・ONNX Runtime Web・Worker|UNVERIFIED|実計測、100ms・50ms・30fps下限/60fps目標、描画と物理提示区別|
|15-01|要求実装対応|Playwright・既存元テスト・03評価契約・独立参照|UNVERIFIED|15譜面・36動作・2VRM・全ブラウザの実行/独立正解・回帰|
|15-02|15譜面全入力判定|Playwright・既存元テスト・03評価契約・独立参照|UNVERIFIED|15譜面・36動作・2VRM・全ブラウザの実行/独立正解・回帰|
|15-03|12ダンス×3BPM=36動作|Playwright・既存元テスト・03評価契約・独立参照|UNVERIFIED|15譜面・36動作・2VRM・全ブラウザの実行/独立正解・回帰|
|15-04|接地重心骨格床貫通|Playwright・既存元テスト・03評価契約・独立参照|UNVERIFIED|15譜面・36動作・2VRM・全ブラウザの実行/独立正解・回帰|
|15-05|複数VRM|Playwright・既存元テスト・03評価契約・独立参照|UNVERIFIED|15譜面・36動作・2VRM・全ブラウザの実行/独立正解・回帰|
|15-06|全入力方式|Playwright・既存元テスト・03評価契約・独立参照|UNVERIFIED|15譜面・36動作・2VRM・全ブラウザの実行/独立正解・回帰|
|15-07|成功MISS中断復帰|Playwright・既存元テスト・03評価契約・独立参照|UNVERIFIED|15譜面・36動作・2VRM・全ブラウザの実行/独立正解・回帰|
|15-08|楽曲追加譜面|Playwright・既存元テスト・03評価契約・独立参照|UNVERIFIED|15譜面・36動作・2VRM・全ブラウザの実行/独立正解・回帰|
|15-09|全UI|Playwright・既存元テスト・03評価契約・独立参照|UNVERIFIED|15譜面・36動作・2VRM・全ブラウザの実行/独立正解・回帰|
|15-10|カメラ背景SE|Playwright・既存元テスト・03評価契約・独立参照|UNVERIFIED|15譜面・36動作・2VRM・全ブラウザの実行/独立正解・回帰|
|15-11|Chrome/Edge/Firefox|Playwright・既存元テスト・03評価契約・独立参照|UNVERIFIED|15譜面・36動作・2VRM・全ブラウザの実行/独立正解・回帰|
|15-12|長時間プレイ|Playwright・既存元テスト・03評価契約・独立参照|UNVERIFIED|15譜面・36動作・2VRM・全ブラウザの実行/独立正解・回帰|
|15-13|ライセンス素材依存監査|Playwright・既存元テスト・03評価契約・独立参照|UNVERIFIED|15譜面・36動作・2VRM・全ブラウザの実行/独立正解・回帰|
|15-14|原因特定|Playwright・既存元テスト・03評価契約・独立参照|UNVERIFIED|15譜面・36動作・2VRM・全ブラウザの実行/独立正解・回帰|
|15-15|実コード修正|Playwright・既存元テスト・03評価契約・独立参照|UNVERIFIED|15譜面・36動作・2VRM・全ブラウザの実行/独立正解・回帰|
|15-16|再検査|Playwright・既存元テスト・03評価契約・独立参照|UNVERIFIED|15譜面・36動作・2VRM・全ブラウザの実行/独立正解・回帰|
|15-17|全回帰|Playwright・既存元テスト・03評価契約・独立参照|UNVERIFIED|15譜面・36動作・2VRM・全ブラウザの実行/独立正解・回帰|
|15-18|独立監査|Playwright・既存元テスト・03評価契約・独立参照|UNVERIFIED|15譜面・36動作・2VRM・全ブラウザの実行/独立正解・回帰|
|16-01|全工程証拠|GitHub Pages公式・既存公開設定・Playwright|UNVERIFIED|固定版/公開URL実動作・HTTP・権利・全必須試験|
|16-02|ソース素材モデル最終確認|GitHub Pages公式・既存公開設定・Playwright|UNVERIFIED|固定版/公開URL実動作・HTTP・権利・全必須試験|
|16-03|版固定|GitHub Pages公式・既存公開設定・Playwright|UNVERIFIED|固定版/公開URL実動作・HTTP・権利・全必須試験|
|16-04|main正式統合|GitHub Pages公式・既存公開設定・Playwright|UNVERIFIED|固定版/公開URL実動作・HTTP・権利・全必須試験|
|16-05|GitHub Pages公開|GitHub Pages公式・既存公開設定・Playwright|UNVERIFIED|固定版/公開URL実動作・HTTP・権利・全必須試験|
|16-06|HTTP接続|GitHub Pages公式・既存公開設定・Playwright|UNVERIFIED|固定版/公開URL実動作・HTTP・権利・全必須試験|
|16-07|公開版コミット一致|GitHub Pages公式・既存公開設定・Playwright|UNVERIFIED|固定版/公開URL実動作・HTTP・権利・全必須試験|
|16-08|公開環境実プレイ|GitHub Pages公式・既存公開設定・Playwright|UNVERIFIED|固定版/公開URL実動作・HTTP・権利・全必須試験|
|16-09|全追加機能|GitHub Pages公式・既存公開設定・Playwright|UNVERIFIED|固定版/公開URL実動作・HTTP・権利・全必須試験|
|16-10|公開不具合解消|GitHub Pages公式・既存公開設定・Playwright|UNVERIFIED|固定版/公開URL実動作・HTTP・権利・全必須試験|
|16-11|最終監査|GitHub Pages公式・既存公開設定・Playwright|UNVERIFIED|固定版/公開URL実動作・HTTP・権利・全必須試験|
## 取得済みコード実体の再取得照合
既存JSON内のコード本文10件と上流blob値を確認。本文文字数でありバイト数ではない。上流blobの独立再計算・コード動作・依存完備は未確認。元ライセンス本文もJSONに保存されているが個別利用条件の確定は別作業。
|repo|file|上流blob|本文文字数|既存保存場所|
|---|---|---|---:|---|
|yomotsu/camera-controls|src/CameraControls.ts|ee77ff113b3117de84d2dc4959f01b8577fc24f7|103661|research/coordination/source-collection/20261214-source-snapshots.json|
|mrdoob/three.js|src/textures/VideoTexture.js|43b67926274674bd12b393415c8d031da54f3f45|3329|research/coordination/source-collection/20261214-source-snapshots.json|
|goldfire/howler.js|src/howler.core.js|5198bdfcd09ee0cf8ae7135c9e455cc493873fc3|82687|research/coordination/source-collection/20261214-source-snapshots.json|
|pixiv/three-vrm|packages/three-vrm/examples/dnd.html|6344da8a73511b889a760862ef836fb8a95afd46|3928|research/coordination/source-collection/20261214-source-snapshots.json|
|V-Sekai/three-vrm-1-sandbox-mixamo|loadMixamoAnimation.js|aa5a129c5cf8d80c9511ca0f711b6a1fbacf1bb6|1771|research/coordination/source-collection/20261214-source-snapshots.json|
|Hrhcoolshegs/beatbricks-live|web/worker.js|a48a529b646e190daf1487e8d81dfdd5cf5bd5de|5554|research/coordination/source-collection/20261214-game-motion-snapshots.json|
|Hrhcoolshegs/beatbricks-live|web/motionbricks.js|e1d084a17240d99c698ba24b4656ffd7a3f73d71|11872|research/coordination/source-collection/20261214-game-motion-snapshots.json|
|Hrhcoolshegs/beatbricks-live|web/app.js|ac4e2fefa187d9da6cb92dfdc525944065416af6|46909|research/coordination/source-collection/20261214-game-motion-snapshots.json|
|ctbot000/rhythm-game|js/audio.js|939c49ba5ab32e0d0215dfe1604611874217d870|14883|research/coordination/source-collection/20261214-game-motion-snapshots.json|
|orangeduck/Motion-Matching|controller.cpp|16a3a2e3acfe3ddae676bfd09cb7c8778668f0e3|90602|research/coordination/source-collection/20261214-game-motion-snapshots.json|
保存JSON blob：af5b00f27a803c0c84668c9dee5ee17fe142dead / 1152bc5e69b2627bec531d047b23c4a4dd0ddf12。既存43資料照合 research/03-01-source-crosswalk.md と評価契約、03-02ゲートを引き継ぐ。独立真値・実素材不足を保持。
## Bへ正式割当（次担当Bのみ）
工程01-02/03/04/05/06/09/10/11。最初の実作業は09-02〜09-09/09-11（持込楽曲の譜面生成）の不足解消。PULSEGRIDの既存audio.jsを再利用し、chart.js、package.json/lockfile、LICENSE、元テストを上流固定commitから取得・照合。候補Rhythm-Forge/CaYaRhythmGameの正確な上流所在・版・権利をWEBで確認し、実装が公開されていなければ代替を追加調査。Essentia.js/Meyda等は既存機能の呼出しで検証し、独自アルゴリズムに切替えない。許可済みの研究資料・source-collectionおよび既存work/audioの隔離範囲で、権利が許すコード・依存を保存。再配布できないものは無断保存しない。元テストまたは実音源を用いた実行で、拍/BPM→譜面イベント、難易度、レーン、保存復元の対応を具体的なログと固定版で示す。試験環境がない場合は実際のエラー、必要環境、次の実行コマンドを固定しUNVERIFIED。URL一覧だけで終了不可。追加課金・Codex・Actions追加起動禁止。保護本体・既存試験・公開設定変更禁止。
以降も同じ工程01の残件（DDRxVRM/AI、背景・カメラ、SE、UI、保存、計測、権利・独立参照）を実行する。C/DはBと同一の実行担当で、前担当の同じ未完了作業を継続。合格済みを反復しない。B→Cの保存先reports/07、実物取得先、入力/出力SHA、実行コマンド/終了コード/ログ、未解決、再開点を固定。保存後fetch_fileで再照合。
工程01は未合格。01-01/07/08は初回対応表までで、各機能の採用候補・権利・取得・実行・互換性が揃うまで工程02へ進まない。新規作業割当の保存は製品実装合格ではない。
