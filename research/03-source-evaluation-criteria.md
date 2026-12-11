# 03-01 公開コード由来の評価基準・測定方法
2026-12-11。旧独自目標を正式基準として扱わない。元テストの適用範囲を維持する。数値は元テストの条件であり、全用途に共通する業界標準ではない。
|出典（固定版）|元関数・テスト|元基準・単位|比較対象・制約|
|---|---|---|---|
|[Beat Bricks game](https://github.com/Hrhcoolshegs/beatbricks-live/blob/37e82202319dab6cfab775fae4d7a52eed41441a/web/tests/test_game.mjs)|__motion, check|30Hzで隣接フレーム骨盤3D距離<0.15m、姿勢停止<1秒、正拍入力は全成功（heatのみ半数以上）、生成区間4以上、pageerror0|元ゲーム22秒/ステージ。静止判定は各骨のqxとlocalYの最大差<1e-5という限定的計測。MISSや待機のユーザー仕様とは別|
|[Beat Bricks beats](https://github.com/Hrhcoolshegs/beatbricks-live/blob/37e82202319dab6cfab775fae4d7a52eed41441a/web/tests/test_beats.mjs)|detectBeats|既知合成音源BPM相対誤差<2%、検出拍から最近傍正解拍の中央値<40ms|拍抜け/重複を直接保証しない|
|[Beat Bricks benchmark](https://github.com/Hrhcoolshegs/beatbricks-live/blob/37e82202319dab6cfab775fae4d7a52eed41441a/web/tools/beat_benchmark.mjs)|detectBeats|元の楽曲BPM相対誤差<3%、中央値<50ms|既知グリッド付き音源。ダンス映像の着拍とは別|
|[Beat Bricks engine](https://github.com/Hrhcoolshegs/beatbricks-live/blob/37e82202319dab6cfab775fae4d7a52eed41441a/engine/tests/test_core.py)|test_resample_keeps_endpoints_and_unit_quats|端点 atol=1e-6、四元数ノルム atol=1e-5|補間の精度、自然さではない|
|[Beat Bricks model](https://github.com/Hrhcoolshegs/beatbricks-live/blob/37e82202319dab6cfab775fae4d7a52eed41441a/web/tests/test_model.mjs)|PythonとJS推論結果|最大位置成分差FP16<3cm、FP32<0.00001m|推論実装同士の一致、足滑りとは別|
|[MotionBricks SOMA tests](https://github.com/NVlabs/motionbricks/blob/54fc563aeaaf819a753d72cc9fdc6713989cdd43/tests/motionbricks/test_soma_generation.py)|test_correction_meets_context_and_target_poses_and_can_be_turned_off|位置成分atol=1e-4m、最大角度誤差<1e-3rad、接地4チャンネル0〜1にclamp|端点補正とモデル契約|
|[MotionBricks foot contacts](https://github.com/NVlabs/motionbricks/blob/54fc563aeaaf819a753d72cc9fdc6713989cdd43/tests/motionbricks/test_foot_contacts.py)|test_skinned_outlines_split_at_the_toe_joint_in_the_bind_pose|バインド姿勢のつま先関節で足メッシュを踵・前足部へ分割、4接地チャンネル、位置atol=1e-6|元足輪郭テスト。実VRM用接地点定義の候補|
|[AnimStudio contacts tests](https://github.com/Sheggyb/AnimStudio/blob/f61e3e08019a6223f10aceb5bc5df7fd9416c459/tests/contacts.test.js)|plantingRemovesSliding, feetDoNotSinkAfterPlanting, idleStaysPut|元歩行maxSlide<5mmかつ元の20%未満、sink<2mm、loopError.relative<0.005、元静止足首差<1cm|歩行・静止専用の元テスト|
|[AnimStudio footReport](https://github.com/Sheggyb/AnimStudio/blob/f61e3e08019a6223f10aceb5bc5df7fd9416c459/src/core/contacts.js)|footReport|支点ごとに平均XZからの最大距離×2、長い接地の前後3フレーム除外、地面座標系、sinkは脚長0.004以下を0扱い|旧同一メッシュ頂点変位とは違う量。sinkのデッドバンドも実床貫通とは異なる|
|[video2mocap core](https://github.com/freddysae0/video2mocap/blob/484bfc5747fc546170bd8051f5c3c878e3697f28/tests/test_core.py)|test_postprocess_kills_foot_skate_when_standing / walk|元静止の平均滑り速度<0.5cm/sかつ元の10%未満、歩行<2cm/sかつ補正前より改善。二骨IK目標誤差<1mm|合成静止/歩行。距離ではなく速度|
|[video2mocap metrics](https://github.com/freddysae0/video2mocap/blob/484bfc5747fc546170bd8051f5c3c878e3697f28/src/video2mocap/qa/metrics.py)|foot_skate, penetration, jitter|連続接地フレームの平均水平速度cm/s、足関節が1cmより下にあるフレーム割合、jerk平均|1cmは貫通判定の閾値であり合格率の基準なし。実メッシュと骨を区別|
|[Groovy comparison](https://github.com/JoeyWangTW/groovy/blob/7aebdba8cc4a94251598a973e6e6996350df1300/tests/unit/scoring/comparison.test.ts)|comparePoses|同一姿勢≈1、位置/スケール変更後>0.95、全く違う姿勢<0.8|2D姿勢比較アルゴリズムの単体テスト、ダンスの自然さの合格率ではない|
|[Groovy movement](https://github.com/JoeyWangTW/groovy/blob/7aebdba8cc4a94251598a973e6e6996350df1300/tests/unit/scoring/movement.test.ts)|getMovementEnergy|元静止<0.001、元ダンス>0.02|元の合成2Dデータの動作検出検査|
|[Kimodo metrics](https://github.com/nv-tlabs/kimodo/blob/e1c219c99b4b94ba48be1fb6a1cbc64ecee4c954/kimodo/metrics/foot_skate.py)|FootSkateRatio, FootContactConsistency|つま先高さ<0.05mの連続2フレーム、速度>0.2m/sを滑りとして割合算出。接地推定整合の既定値は速度0.15m/s、高さ0.10m|骨位置ベースの評価閾値。滑り割合の合格上限は定義なし。推定ラベルを正解とはしない|
|[mir_eval beat](https://mir-eval.readthedocs.io/latest/api/beat.html)|f_measure|対応許容幅70ms、precision/recallからF値|拍抜け・過剰検出を補完する公開評価方法。F値の合格下限は未指定|
## 適用方針
1. 元テストは元コード・元データ・元閾値の組で再現する。既存合格の証拠を再利用する。
2. VRM比較では接地点・座標・単位・サンプルレートを03-02で確定する。旧測定も残す。元テストの5mm/2mmを無条件に実ダンスへ転用しない。
3. ゲームの動作連続性はBeat Bricksの元検査を利用する。MISS停止、待機、同時押し、両足リズムはユーザー仕様に照らして追加する。元の常時ダンスを正解にしない。
4. 拍検出は元ゲームのBPM/中央値とmir_evalを併記。音と画面の同期、入力→描画の遅延とは別に計測する。
5. 未確定：連続VRMの実支持点の許容滑り・貫通、ダンス中の重心と自然さ、入力→描画の上限、音声映像同期、最低FPS、拍F値の合格下限。元ゲームの実測または公開評価条件と照合して根拠を確定するまで正式な合否にしない。
03-01進行中。既存ゲーム・上位ロードマップは未変更。今回は元ソースの確認と基準表の作成であり、新規動作テストではない。

## 追加照合：入力反応・描画・音声映像
- [osu-framework TestSceneLatency.cs](https://github.com/ppy/osu-framework/blob/fe47c276c0e980b9e5eee2ac27bcf2a33ee281b3/osu.Framework.Tests/Visual/Performance/TestSceneLatency.cs) blob f80c34047482113e398f9dc34d491dd302aa5c8f：入力で画面を白くしVSync/VRR/2x/4x/8x/無制限・スレッド方式・GPU負荷0〜1000を切替。入力から物理表示の測定用で、固定合格msはない。
- [osu-framework FrameTimeDisplay.cs](https://github.com/ppy/osu-framework/blob/fe47c276c0e980b9e5eee2ac27bcf2a33ee281b3/osu.Framework/Graphics/Performance/FrameTimeDisplay.cs) blob 6a8ec6008692c8d6d083ee5b76a2f687dfdf91eb：FPS、処理時間（Sleep/SwapBuffer除く）、jitterを分離し10Hzで表示。最低30FPSの合格閾値はない。
- [VirtuosoCircuit clock.test.ts](https://github.com/naltinbas/VirtuosoCircuit/blob/9770fa94058175cc8b986f25e294cbf0279ea185/tests/clock.test.ts) blob 4512deffb2431d2eee2301abc78933e6442da09e：20回の停止再開でドリフト0、速度変更と逆変換の一致。偽時計を用いるため実音響の証拠ではない。[calibration.test.ts](https://github.com/naltinbas/VirtuosoCircuit/blob/9770fa94058175cc8b986f25e294cbf0279ea185/tests/calibration.test.ts) blob 27c814b5b039f6b35eb5e0f92240fc4e8346b056：出力遅延30msを差し引く、2.5MAD外れ値除外、中央値オフセット、画面拍位相。入出力の補正方法を比較できるが固定の物理遅延合格値なし。
- [AIST++ Google Research](https://research.google/blog/music-conditioned-3d-dance-generation-with-aist/)：音楽と3D動作のBeatAlign、動作品質と多様性は別評価。元データ・評価実装との照合は未完了。[EDGE eval_pfc.py](https://github.com/Stanford-TML/EDGE/blob/17c3428669ed6733edd9d8c66f7dc62060b8e46d/eval/eval_pfc.py) blob acce16af71775bc7b694b8ad9bf624adb6b5f34e：30Hz、Z-up、両足の足首/つま先最小水平変位と正規化骨盤加速度の積。PFCは単一の接地判定でも普遍的合格値でもない。既存のゼロ除算問題も維持。
## 元ゲームの動作連続性評価を既存実測VRMデータに再適用
入力：[Kimodo比較artifact](https://github.com/wakazo1985/dance/actions/runs/48774661620/artifacts/16517778259)、4素材2170フレーム×補正前後、各54関節。実VRM正規化骨格の [x,y,z,qx,qy,qz,qw] 配列を元Beat Bricks test_game.mjsの__motionへ渡した。poseAtのみ保存済みデータを返すアダプター。Node v22.16.0で実行。元関数の本文・30Hz・閾値は変更しない。
|モデル|素材|補正前最大骨盤移動m|補正後最大骨盤移動m|停止秒（前/後）|元連続性2項目|
|---|---|---:|---:|---:|---|
|VRM0|60_01|0.06562063109574996|0.06562065154801021|0/0|合格|
|VRM0|60_02|0.09681093516998618|0.09681093787886923|0/0|合格|
|VRM1|60_01|0.06649432968178144|0.06649434930925012|0/0|合格|
|VRM1|60_02|0.09809996163425816|0.09809994815855226|0/0|合格|
全8データでjump<0.15m/still<1sを満たした。元関数の静止判定は全骨のqxとlocalYのみを比較するため、全身の自然さ・全角度の静止判定を保証しない。保存データへの再評価であってゲームE2E・描画・入力反応・物理接地の検査ではない。先行の接地4条件不合格を取り消さない。入力遅延等の正式基準は未確定、03-01進行中。

## Kimodo公開評価式の実VRM再計測（03-01）
[元評価コード](https://github.com/nv-tlabs/kimodo/blob/e1c219c99b4b94ba48be1fb6a1cbc64ecee4c954/kimodo/metrics/foot_skate.py) blob 2e1b77c862beacbdd72265e855b2f77b6e8cbec2、[公式評価定義](https://research.nvidia.com/labs/sil/projects/kimodo/docs/benchmark/metrics.html)、[公式ベンチマーク](https://research.nvidia.com/labs/sil/projects/kimodo/docs/benchmark/results.html)。実測artifact 16517778259の4クリップ2170フレーム×補正前後。scipy RotationのFKとNumPyで元FootSkateFromContacts / FootSkateFromHeight / FootSkateRatioの式を独立再計算した。元PyTorchクラスそのものの実行ではない。Y-up、30Hz、実測床を原点とし、左右足首/つま先を4関節に割り当て。元の推定接地タグは踵/つま先に複製されたまま。
|VRM/素材|接地タグ基準平均速度 前→後 cm/s|最大速度 前→後 cm/s|床1cm超貫通フレーム 前→後|高さ5cm未満の連続つま先サンプル数 前→後|
|---|---:|---:|---:|---:|
|0/60_01|31.988→28.823|555.704→564.134|161→100|0→9|
|0/60_02|38.856→37.537|325.198→1140.517|168→65|0→8|
|1/60_01|32.526→29.619|648.420→626.112|27→356|73→713|
|1/60_02|39.810→38.750|324.923→1091.271|21→314|42→681|
足首/つま先の3次元速度を接地タグで重み付けした平均は全4条件改善。ただし最大速度・実メッシュ貫通は悪化する条件がある。公式の高さ5cmによる判定はVRM0の静止つま先骨が床から9.378cm、VRM1は3.760cmという骨位置差があり、VRM0補正前は連続接地サンプル0。分母ゼロを滑り0%合格とみなさない。実メッシュの接地点校正が必要。
公式ベンチマークのSOMA v1.1 text-followingでは参照実収録Skate 1.711〜2.106cm/s、生成3.278〜4.573cm/s、Contact 0.972〜0.985（掲載6条件×2モデルの範囲）。これらは異なる骨格・素材・接地正解での集計値であり今回のVRMの合格上限へ直接転用しない。公式も実収録と生成を同一条件で比較する手順を取る。03-02において元収録と実VRMの接地点を合わせることが必要。旧不合格は維持。工程03-01未完了、本体変更なし。

## 既出ゲームの残りの評価・設定照合
|元ソース（工程01取得blobと一致）|確認した実装|工程03の扱い|
|---|---|---|
|[In-the-Browser game.js](https://github.com/JonJWong/In-the-Browser/blob/main/src/game/game.js#L320-L357) blob 19ff432a9d407295fc0caf42247ea5b4b48046fd|判定距離20/30/40/50/60、fps変数75|画面上の距離。msや実FPSの品質基準に転用しない。同時MISS欠落の既存記録を保持|
|[4koneko renderer.js](https://github.com/koneko/4koneko/blob/master/rwk/renderer.js) blob 54300c8ffd945cf52305f81c6a2fe2c90132e53c|4レーン描画、ホールド表示|VRM/足接地/性能合格値なし。元描画比較に限定|
|[Dance Game Godot game.gd](https://github.com/emirthab/dance-game-godot/blob/main/scripts/game.gd) blob 085a437589acc82d1702a8ba012de247df315a35|タイマー最小0.4秒、短縮量0.017秒、3MISS停止（既存実行済み）|ゲームルール。ユーザーの1MISS中断と異なるため不採用|
|[Dance Duel main.js](https://github.com/wmasday/dance-duel/blob/main/main.js#L336-L380) blob 689db5507301de6a9e8f01c39aae6de6cb2e88c6|入力距離40px未満、10 PERFECT後の特殊ダンス10000ms|独自ゲームルール。入力から描画までの遅延や着拍ではない|
|[threejs-osc-dance index.html](https://github.com/bntre/threejs-osc-dance/blob/b1593adaca51aac0899955e43a048b938db052c7/index.html) blob 246ee3b81f53efe15d78610793ac9c2d8dfcadb0|calculateTimescaleはクリップ時間と拍数から速度算出、additive重み下限0.01、subclipLoop既定30Hz|モーション合成の設定。MISSで完全中断する仕様と重み下限は衝突|
|[JustMove game.js](https://github.com/yingwang/justmove/blob/main/game.js) blob 20639b372100c339cf90459af71bce8b6f0ff847|肩幅に対する頷き0.18/首振り0.15、各ポーズの座標比較を加重採点|2D動作検出の設定。VRMの物理的自然さの合否ではない|
|[Clone Dance pose_extractor.py](https://github.com/algomlop/Clone-Dance/blob/main/pose_extractor.py) blob dee85a0c3d1b32631477d80da0a96ae003ad1163|動画FPSとフレーム番号から時刻を算出、関節角を抽出|評価用データの抽出。物理接地・入力応答の合格値なし|
上記は確認したファイルに関する判断であり、リポジトリ全体に品質テストが存在しないとは断定しない。
## 評価方式の整理
比較の中心は元Beat Bricksの実ゲームテスト、MotionBricksの骨格契約、AnimStudio/video2mocap/Kimodoの元評価関数。入力判定はStepMania/StepFever、楽曲の拍検出はBeat Bricksとmir_eval、音声時計はStepFever/PULSEGRID/VirtuosoCircuit、入力と画面の遅延の測定はosu-frameworkの方式。すでに取得した元テスト合格を再利用する。全身の自然さ、接地、入力応答、同期を別の指標として扱う。実VRMダンスの普遍的な絶対合格値は確認できていないため、元収録・既存ゲームと同一条件の比較を根拠候補とし、数値の確定を03-02の基準データ確立と切り離さない。03-01の全資料照合はなお未完了（既存31件・追加資料の一部について元評価ファイルの追加確認が残る）。新規動作テストなし。
