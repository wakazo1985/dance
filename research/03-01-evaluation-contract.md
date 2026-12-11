# 03-01 評価・入力契約の固定
2026-12-12。既存ROADMAP.mdの数値を変更しない。普遍的業界標準ではなく、このプロジェクトの既存設計目標に由来する必須の棄却条件として適用する。単一の閾値通過だけで品質合格にしない。元公開コードの元テスト・指標・データ条件を保持する。03-01で決めるのは測定契約であり、後続の実動作合格ではない。

## 1. 合否を一義的に判定できる測定契約
全条件をANDで判定。欠測・分母ゼロ・正解不明は合格にしない。平均値だけで最大値違反を隠さない。従来の足首計測と同一頂点計測も別列で保持する。新しい数値上限は導入せず、従来値を緩和しない。

|項目|既存プロジェクト棄却条件|追加の元コード・同一データ条件|測定量・単位|
|---|---|---|---|
|02 足滑り|従来の5cmを超える固定区間が1件でもあれば不合格|元AnimStudioの元歩行テスト5mm未満かつ補正前の20%未満、元video2mocap静止平均0.5cm/s未満かつ元の10%未満・歩行平均2cm/s未満かつ補正前より改善の各元条件で合格。実ダンスでは独立した支点ラベルに従い、意図した滑走・回転を誤固定しない。同じ測定条件・独立した支持点参照による最大滑りを超えないことも必須。目視で不自然な滑りが残れば不合格。|Y-up、m→cm、固定区間の同一支点IDの開始XZからの最大距離。足首・支点・その他頂点を分離。元Kimodoの接地/高さ/速度の結果も別列で保存。|
|03 床貫通|従来の1cm超が1フレームでもあれば不合格|元AnimStudioの元歩行sink<2mmを元footReportで再現。実モデルの足裏メッシュの実最低高さを測り、同じ測定条件で独立参照の最大深度を超えず、映像で意図しない床貫通がないことを確認。数値デッドバンドを実床に転用しない。|モデル固有の校正済み床に対する各スキン頂点Yの最小値。最大深さcm、該当フレーム数、左右と部位。|
|04 入力反応|既存100ms以内を全成功入力の反応開始目標として維持。超過1件でも必須反応ゲート不合格|元ゲームの判定時間窓と別。AI生成完了時間と初動を分離。MISS中断も入力から描画変化まで測定。元osu-frameworkの視覚提示測定方式と比較。|同一monotonic clock、イベント発生・受付・状態変更・レンダリング・提示を別記録。max/p95/median、ms。ブラウザ推定提示と物理表示は別結果。|
|05 音楽同期|既存着拍誤差50ms以内。譜面または振付で指定された音楽イベントとの一対一照合で超過・未対応を不合格|元Beat Bricks合成BPM<2%かつ中央値<40ms、実曲BPM<3%かつ中央値<50ms。mir_evalの70msはF値算出の照合幅のみ。欠落/過剰検出も別集計。全拍で着地を要求しない。|秒のaudio clockをgetOutputTimestampのcontextTime/performanceTimeで単調時計へ写像。入力判定、音源拍検出、振付の着拍、画面提示を分離。物理音響は代替測定で合格にしない。|
|06 描画性能|既存60fps目標、30fps下限を維持。アクティブな連続描画で30fpsを下回る区間は不合格。60fps未達も目標未達として別記|表示リフレッシュレート、browser/OS/CPU/GPU、解像度、モデル、楽曲、WebGPU/WASM、warm/cold、負荷、計測期間を固定して記録。停止時を別区間扱い。入力/AI生成中も測る。|描画フレーム時間ms、描画完了数/実経過秒、1秒の非重複窓別FPS、p95・maxフレーム間隔。rAF callbackだけで実提示FPSを保証しない。|
|共通|元要求：左右誤り0、NaN0、意図しない両足浮き0、二重判定0、MISS後の成功振付継続0、同時押しの片足化0、回帰0|元MotionBricksの端点誤差1e-4m/1e-3rad、元IK-test/vrm-game-starter/ozz等の各元条件、参照動画の全身目視。元データの真の支持・振付意図が不明な場合は判定保留。|各独立テストの入力・期待値・実出力・失敗IDを保存。|

注：上の5cm/1cmは品質の十分条件ではない。5cmを自然な滑りとして許容する宣言ではない。既存目標を棄却側に保持し、元検査と独立参照・映像の必要条件を併用する。新しい一律の絶対閾値を勝手に設定しない。既存03-roadmap.mdの旧暫定値の由来を消さず、評価項目を変更する場合は明示する。基準機の実際の性能や後続テストの合格はここでは主張しない。

## 2. WEB一次資料照合
- [Pražák et al., Perceptual evaluation of footskate cleanup, Eurographics 2011](https://diglib.eg.org/collections/0a837160-7427-4984-be26-e52a13e7d092)：多くの条件で21mm未満の足滑りも視認される。旧5cm単独を品質合格にできない。
- [UnderPressure 2022](https://diglib.eg.org/items/def192e5-ad91-4409-b078-7d564fbaefb5)：足圧同期モーションによる接地評価。骨位置だけを正解にしない。
- [Kimodo benchmark metrics](https://research.nvidia.com/labs/sil/projects/kimodo/docs/benchmark/metrics.html)：接地信号に基づく速度・高さによる速度・整合性を分ける。同一の参照条件を比較し、異なるデータの集計値を閾値にしない。
- [RAIL](https://web.dev/articles/rail)：入力から描画反応100ms、60fpsのフレーム予算を説明。音ゲー専用の許容値とは主張しない。
- [Rendering performance](https://web.dev/articles/rendering-performance)：60Hzで16.67ms/フレーム、アプリ処理10msの目安。
- [Audiovisual synchrony perception in observing human motion to music, 2019](https://doi.org/10.1371/journal.pone.0221584)：視聴覚同期の感度は刺激・経験に依存。50msは既存プロジェクト目標として保持するもので一般保証ではない。
- [MDN AudioContext.getOutputTimestamp](https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/getOutputTimestamp)：出力音声時刻とperformance.now()の時間原点の対応。物理スピーカー計測の代替ではない。

## 3. 主要43資料の入出力対応表
以下は用途に関係する契約に限る。公開元の実ファイル・固定版は[元クロスウォーク](03-01-source-crosswalk.md)、[工程01](01-source-audit.md)、[工程02](02-additional-technical-research.md)、[追加調査](03-cross-domain-contact-research.md)、[元評価法](03-source-evaluation-criteria.md)、[検証ゲート](03-01-gate.md)を参照。元アプリの全機能を実行したという意味ではない。
|No|対象と主関数|入力/出力契約・非互換部分|
|---:|---|---|
|1|StepMania Player: JudgedRows/JudgeRow/GetWindowSeconds/UpdateHoldNotes|ノーツ行・列、譜面拍・秒、判定窓秒、ホールド開始/終端。判定済み行を重複処理しない。現行判定幅を置換しない。|
|2|DancingCharacters LoadNextSong/Update|曲BPMとゲーム状態からrest/warmup/dance、再生倍率。常時成功ダンスは不採用。|
|3|StepFever judgeHit/checkMiss/Conductor/AudioPlayer|譜面時刻、入力時刻、offsetと判定窓はAPI内部秒（22.5ms=0.0225s）、getTimingErrorの出力はms、Toneの秒時計。音声停止・復帰は時計を共有。|
|4|In-the-Browser Game.metricsIni/step|画面px距離、描画Canvas。秒基準に直接変換しない。判定ロジック・MISS欠落は不採用。|
|5|4koneko Renderer/LongNote|PIXI.Spriteとpx座標、開始/中間/末尾、ms。フレームごとの移動は音声時刻の代替にしない。|
|6|PULSEGRID buildChart/judgeFor|音楽イベント、BPM、難易度→時刻・レーン。逐次音源とMP3解析は別。|
|7|Godot game.gd _input/_process|Godot入力・delta秒、MISS回数。3MISS停止は要求に不適合。|
|8|Yakuza DancerController.ChangeAnimation|Unity Animatorのインデックス・状態、ランダム。範囲外不具合・入力非連動は不採用。|
|9|Dance Duel handleInput/switchAnimationWithDuration|px判定、ms期限、AnimationAction。対戦とMISS継続を採用しない。|
|10|threejs-osc-dance subclipLoop/calculateTimescale|three.js AnimationClip秒、拍数/BPM、マスク・加算レイヤー。元モデルとVRMの骨名・座標を変換。|
|11|Beat Bricks Dancer/transition/worker/foot_lock|30Hz、77骨（モデル30骨）、m Y-up xyzw。4ガイド姿勢→目標姿勢→時系列、4接地 LH/LF/RH/RF。世代番号を状態と結び付ける。|
|12|MotionBricks SOMA create_input/decode/solve_two_bone_ik|モデルテンソル、局所位置/回転、Y-up m xyzw、局所/世界変換と親子階層。生成長トークン制約、端点/4接地信号を維持。|
|13|Motion Matching contact_update/inertialize_pose_transition|親子骨格、局所/世界座標、dt秒、左右別接地状態・速度/慣性化。固定解除設定は許容滑りではない。|
|14|GenoView TwoBoneInverseKinematics/UpdateFootLockingState|C骨格、足目標、左右状態、dt。実VRM実寸法へ適合が必要。|
|15|three-vrm VRMHumanoid|VRM0/1、normalized骨とraw骨を別管理、updateで同期、mとxyzw、スキン変形後の頂点測定。|
|16|VRMA createVRMAnimationClip|VRMC_vrm_animationと正規化VRM、AnimationMixer秒、クリップ別時刻。|
|17|VRoid公式|VRM仕様・モデル参照、実行関数なし。|
|18|CMU ASF/AMC/C3D|実収録60Hz（対象2件）、C3D mm、AMC元単位換算0.0254/0.45 m、足マーカーと骨点別、圧力なし。|
|19|open-vrma cmu2vrma/analyze|配布BVH120Hz相当から30Hz VRMA、先頭T-pose除外、推定区間ラベル、実時間の約2倍速。|
|20|Groovy comparePoses|torso frame、2Dランドマーク正規化、角度/相対位置/速度。3D物理正解にしない。|
|21|JustMove landmarksToAvatarOpts|2Dランドマーク、肩幅正規化、左右別腕脚、共通腰位置。奥行き欠落。|
|22|Clone Dance extract_from_video/_calculate_angles|動画フレーム/FPS→時刻、2D/推定3D座標と関節角。計測範囲を区別。|
|23|GitHub Pages|静的Web公開、commit/artifact/HTTP。動作品質の測定器ではない。|
|24|vrm-game-starter solveTwoBoneIK|左右脚長m、骨盤、足目標と膝方向、固定骨長。地形向け。|
|25|ecctrl-vrm FootIK|地面raycast、足の法線と骨盤、アニメーション後更新。24と同系統。|
|26|three-ws-motion solveLeg/centreOfMass|骨長・関節目標・推定質量・支持中心。静止重心補正でダンスの横リズムを消さない。|
|27|Ekza Studio leg-ik-holds-feet|エディタの骨盤・足世界変換、IK、解除、元モデル。|
|28|walk-cycle-animation dance_cmu/check_dance|CMU由来2D、位相と左右接地、脚長正規化の速度/距離。3D m基準へ直接転用不可。|
|29|Rhythm-Dance SyncedDancer|Unityイベント、2拍周期、4方向pose・拍位相、解除。|
|30|V2Fun animated-avatar|クリップ長秒、骨格、hold/loop/fit。固定再生なのでゲーム中核には不適合。|
|31|EDGE eval_pfc|30Hz、Z-up、足水平変位×骨盤加速度、ゼロ分母を無効。|
|32|AnimStudio findContacts/plantFeet/footReport|Y-up, m, clip全区間、左右足、踵/前足部支点切替、groundとheight、元の速度と距離の定義。|
|33|video2mocap detect_contacts/lock_feet|Y-up m、Motion skeleton固定offset、wxyz、fps、別々の接地点、全区間の低域処理。|
|34|UnderPressure DeepNetwork/Contacts/Feet/Cleaner|Z-up m, 100Hz, Xsens23骨、[front/back,left/right]、圧力→体重比、元global quaternionはwxyz（util.SU2.identityの先頭成分1）。BeatBricksへ[2,0,3,1]、逆[1,3,0,2]。元足圧正解と予測は別。|
|35|ozz-animation IKTwoBoneJob|骨行列、target/pole、重み、最大伸展、足元raycast、親子順。接地分類は外部。|
|36|SOMA Retargeter detect_contacts_velocity_jerk/project_foot_landmarks|Z-up m、世界tx [T,J,7] xyzw、heel/toe局所点とsole normal、速度/jerk、フレームレート。VRMのcalibrationが必要。|
|37|GMR retarget|SMPLX入力辞書body→position,quaternion、MuJoCoロボットqpos、Z-up、wxyz。mink制約。VRM直接適用しない。|
|38|footskate_reducer DatasetInference/BasicTemporalModel|OpenPose Body25, T×25×3、hip基準、下半身16点、7時刻×16×2入力、4確率0.5閾値。動画2DからVRM3Dへ直接入力しない。|
|39|IK-test twoBoneIK/FootContact|world位置・脚長・目標/pole、到達可能距離clamp、接地位置と速度・dt/halflife。足ごとの単一支点固定で踵/前足部4領域は未実装。元fixtureと実VRMを分離。|
|40|Kimodo correct_motion/FootSkateFromContacts|Y-up m、wxyz回転、親子骨長固定、root targetとfullBodyMask、4足信号。metricは[T,J,3]と長さ、fps、6接地ではToeEnd除外。|
|41|osu-framework TestSceneLatency/FrameTimeDisplay|入力イベント→画面変化、GPU/refresh負荷、FPS/frame time/jitter。元C#フレームワークでありWebに直接移植しない。|
|42|VirtuosoCircuit clock/calibration|時計、出力遅延、停止再開、中央値校正。偽時計単体と実音響を分離。|
|43|mir_eval.beat.f_measure|昇順の参照/推定拍秒配列、一対一許容70ms、F1。ゲーム着拍許容値とは別。|

契約表は全43資料の用途を網羅する。ただし元コードの全機能や未実行部分までの確認とは別。03-01の元コード実行残件は最新の実行台帳に従う。03-02以降には移行しない。

## 4. 03-01の評価ルールの確定（既存設計目標を変更しない）
プロジェクト用の判定規則として、上位ROADMAPの既存目標を必要条件に固定し、適合する元テスト・独立正解・映像確認をANDで要求する。実ダンスの普遍的な許容値は公開研究で確認できないため、新しい一律許容値の提案を完了条件にしない。未承認の新規数値は採用していない。旧上限の適用対象を勝手に変更せず旧測定を別列で保存する。
- **足滑り**：独立した固定支持区間で同一点の最大水平距離が、既存0.05mと同条件の独立参照最大値の小さい方以下。元AnimStudio/元video2mocapは元定義・元データ条件の別ゲート。意図した移動・支点回転・遊脚は固定対象から区別し、誤固定・見逃しは0。目視異常があればFAIL。足圧だけを滑走意図の正解にしない。
- **床貫通**：校正済み床に対する実頂点の最大深さが、既存0.01mと同条件の独立参照最大値の小さい方以下。元歩行のsinkテストは元定義の別ゲート。意図しない床貫通が映像にあればFAIL。
- **独立参照**：評価対象自身の予測や補正結果を参照に使わない。モデル、部位、支持区間、時刻、床、単位、測定方法、量子化条件を一致させる。独立した支持点・意図の情報や対応付けがないときはUNVERIFIEDであり、良好な数値やテスト実行成功を代替にしない。参照は03-02で確定する成果物であり、この段階で取得済みと主張しない。未知の数値許容を自由に追加しない。
- **入力反応・着拍**：既存100ms/50msを上限とする。入力イベントと実姿勢変化、指定された音楽イベントと対応する実姿勢イベントを一対一で記録。欠測・未対応は合格にしない。物理提示・音響とブラウザ計測は別。
- **描画**：既存30fps下限、60fps目標。既存tests/browser.mjsのChromium headless/SwiftShader・1440×900をCIでの比較条件として明記（固定版・runner・実測機情報もログに保存）。CIソフトウェア描画は実ユーザー機・実画面提示と同一ではない。アクティブ1秒窓の最低値と全体のmax/p95、60fps目標達成有無を別報告する。1秒窓は測定上の選択。
- 判定コード[03-01-quality-gate.py](03-01-quality-gate.py)は既存上限と同条件参照比較の両方、ゼロ条件、根拠不足、映像確認失敗を検査する。元指標の実装ではなく判定層。14の単体テスト成功[run48824760704](https://github.com/wakazo1985/dance/actions/runs/48824760704)。fixtureは製品のPASSではない。
根拠追加：[Kimodo Metrics](https://research.nvidia.com/labs/sil/projects/kimodo/docs/benchmark/metrics.html)は生成とground truthを同じ評価指標で別々に測る。[Kimodo Results](https://research.nvidia.com/labs/sil/projects/kimodo/docs/benchmark/results.html)でも計算精度・条件の違いが結果に影響することを明記。これらは同条件比較の根拠であって、上記の厳しいAND規則そのものはこのプロジェクトで選んだ判定方針である。[Kovar et al.](https://graphics.cs.wisc.edu/Papers/2002/KSG02/)は足plant制約を厳密に満たす元手法を説明。知覚研究と元公開テストを併用し、旧値を品質の十分条件としない。
