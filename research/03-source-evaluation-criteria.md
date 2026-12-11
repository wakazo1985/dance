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
