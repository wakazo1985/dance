# 工程01 技術解析・再調査（2026-12-11）

目的：公開ソースの内部処理を追跡し、DDR型1人用VRMダンスの実装根拠を得る。利用許諾調査を今回の目的にしない。既存ゲーム・ロードマップ・公開処理は変更しない。基準 index.html blob 9c0c5d6de1b8126b52717c70cac5c448ef231446 / avatar.js blob 7949e7015e05effa81d2389e40258622e0737e64。前回の取得台帳は [01-source-audit.md](01-source-audit.md)。

## 1. 全23資料の技術対応
| No. | 資料・実コード | 処理内容・今回の適用先 |
|---|---|---|
| 01 | [StepMania Player.cpp](https://github.com/stepmania/stepmania/blob/5_1-new/src/Player.cpp) 74,245,1200–1315 | 判定済み行の管理、判定窓、同じ開始行のホールド群と終了判定。入力イベントにノーツID・譜面時刻・行IDを持たせる参考。ホールドは新規仕様なので勝手に追加しない。 |
| 02 | [DancingCharacters.cpp](https://github.com/stepmania/stepmania/blob/5_1-new/src/DancingCharacters.cpp#L178-L245) | rest→warmup→dance、BPMと再生速度の連動、曲停止時の動作停止。入力でダンスを開始する仕様にはそのまま使えない。 |
| 03 | [StepFever judgment](https://github.com/religa/stepfever/blob/main/packages/core/src/judgment/engine.ts), [conductor](https://github.com/religa/stepfever/blob/main/packages/core/src/conductor/conductor.ts) | 音声時計を唯一の基準とする。判定・MISSとも補正済み時刻を使用、仮想時刻による再現テスト、入力成功とMISSを別通知。描画FPSに依存しない。 |
| 04 | [In-the-Browser](https://github.com/JonJWong/In-the-Browser/blob/main/src/game/game.js#L150-L245) | 4方向をレーンへ対応、ノーツ消去とコンボ/判定表示。画面上の距離を基準に採点する方式はFPS依存の懸念があるため音声時刻方式を維持。 |
| 05 | [4koneko](https://github.com/koneko/4koneko/blob/master/rwk/renderer.js) | レーン点灯、通常ノーツと長押しの頭・中・尾を別スプライトで表現。画面比較に使用し現行UIを無断変更しない。 |
| 06 | [PULSEGRID](https://github.com/ctbot000/rhythm-game/blob/main/js/chart.js#L135-L230) | 音源イベント→拍グリッド→音色・音高別候補→密度上限・同時押し上限・同レーン間隔を満たすノーツ選択。現行の固定パターン譜面との差を検証。 |
| 07 | [Dance Game Godot](https://github.com/emirthab/dance-game-godot/blob/main/scripts/game.gd#L31-L120) | 成功時にmistake=0、失敗で加算、3回失敗で別アニメ・停止。1MISSで即待機という要求とは異なる。イベント連動の比較に使用。 |
| 08 | [Yakuza Dancing Game](https://github.com/DominikEndrych/Yakuza-Dancing-Game/blob/main/Yakuza%20Dancing%20Game/Assets/Scripts/DancerController.cs) | Animator.SetTriggerで振付切替、直前の振付番号を避ける処理。乱数で勝手に踊らせず入力方向・コンボを選択条件とする。 |
| 09 | [Dance Duel](https://github.com/wmasday/dance-duel/blob/main/main.js#L319-L500) | idle/dance/perfectの3アクションをフェードで切替。成功で10秒延長、MISSはコンボリセットだけ。10秒継続やMISS無反応は不採用。 |
| 10 | [threejs-osc-dance](https://github.com/bntre/threejs-osc-dance/blob/main/index.html#L441-L515), [振付定義](https://github.com/bntre/threejs-osc-dance/blob/main/setup_michelle.js) | クリップ長と拍数から再生速度を計算、交互レイヤでクロスフェード、HEAD/ARMS/LEGSのトラック選択と加算合成、位相同期。足接地を壊さない上半身合成に活用。 |
| 11 | [Beat Bricks Live app.js](https://github.com/Hrhcoolshegs/beatbricks-live/blob/main/web/app.js#L113-L194), [worker.js](https://github.com/Hrhcoolshegs/beatbricks-live/blob/main/web/worker.js), [motionbricks.js](https://github.com/Hrhcoolshegs/beatbricks-live/blob/main/web/motionbricks.js), [footlock.py](https://github.com/Hrhcoolshegs/beatbricks-live/blob/main/engine/beatbricks/footlock.py), [author_moves.py](https://github.com/Hrhcoolshegs/beatbricks-live/blob/main/engine/tools/author_moves.py) | 現在姿勢4フレーム→目標姿勢→AI遷移→拍上のセグメントへ挿入。77骨格、両足接地4信号。初期姿勢と12種の手続き的振付定義を確認。自動継続は変更必須。 |
| 12 | [MotionBricks SOMA engine](https://github.com/NVlabs/motionbricks/blob/main/motionbricks/model/soma/engine.py#L129-L222) | 現在姿勢と目標姿勢を世界座標に変換、左右股関節から向きを合わせる、推論出力を局所骨格と接地情報に復号、始点と終点を補正。JS側はこれを移植している。 |
| 13 | [Motion Matching](https://github.com/orangeduck/Motion-Matching/blob/main/controller.cpp#L770-L970) | 接地開始位置を固定、離地または移動距離超過で解除、慣性化で速度を滑らかに変える。膝の方向と脚の最大伸展を制約する二骨IK。 |
| 14 | [GenoView Foot Locking](https://github.com/orangeduck/GenoView-InverseKinematics/blob/main/genoview.c#L990-L1105) | 左右独立のFootLockingState、lockDistance/unlockDistance、接地高さ、位置/速度オフセットと三次慣性化。両脚の接地状態を別々に保持する根拠。 |
| 15 | [VRMHumanoidRig.ts](https://github.com/pixiv/three-vrm/blob/dev/packages/three-vrm-core/src/humanoid/VRMHumanoidRig.ts) | 元骨のワールド位置と基準回転から正規化階層を構築、正規化回転を元骨に転写、hipsはワールド座標から親の局所座標へ変換。 |
| 16 | [createVRMAnimationClip.ts](https://github.com/pixiv/three-vrm/blob/dev/packages/three-vrm-animation/src/createVRMAnimationClip.ts) | 正規化骨へ回転トラックを接続、VRM0は回転x/zと移動x/zの符号反転、hips高さ比による移動量調整。独自SOMA転送の座標検証に使用。 |
| 17 | [VRoid公式](https://vroid.pixiv.help/hc/ja/articles/4402394424089) | モデルの配布・利用に関する資料で、ダンス制御コードではない。技術面ではモデル差し替え試験の対象選定に限定。 |
| 18 | [CMU subject 60](http://mocap.cs.cmu.edu/search.php?subjectnumber=60) | 実際のサルサ収録を比較基準とする。元ASF/AMCの時系列とVRMAの一致はまだ未検証。 |
| 19 | [open-vrma 60_01](https://huggingface.co/datasets/Sanami/open-vrma/blob/9c72828e908cc314200a9abff7e2dffcc7a47208/cmu/60_01.motion.json), [60_02](https://huggingface.co/datasets/Sanami/open-vrma/blob/9c72828e908cc314200a9abff7e2dffcc7a47208/cmu/60_02.motion.json) | 2本の実VRMA検査では左右脚・膝・足・腕・肘・腰の回転チャンネル10/10。BPM信頼度0.38/0.33のため拍を実測し、動作タグを鵜呑みにしない。 |
| 20 | [Groovy comparison.ts](https://github.com/JoeyWangTW/groovy/blob/main/src/scoring/comparison.ts#L66-L228) | 骨方向の正規化・内積比較、関節角変化の方向と大きさの比較。元の動きがあるのに転送後静止している関節を検出。2Dの式は3D骨格に適応が必要。 |
| 21 | [JustMove game.js](https://github.com/yingwang/justmove/blob/main/game.js#L941-L1055) | 左右の肩・肘・手首、股関節・膝・足首を個別取得、固定骨長に方向を転送、しゃがみと体幹傾きを測定。2D描画のため3D IKそのものではない。 |
| 22 | [Clone Dance pose_extractor.py](https://github.com/algomlop/Clone-Dance/blob/main/pose_extractor.py#L177-L276) | 動画フレーム時刻→MediaPipe座標→関節角、信頼度不足は欠損扱い。実際の録画の比較に用いる。関節角計算は2Dなので3D骨格の直接計測と区別。 |
| 23 | [GitHub Pages公式](https://docs.github.com/en/get-started/start-your-journey/deploying-your-website-automatically) | 静的成果物を作成、アップロードしてデプロイ。動作検証を公開前ゲートにする。ゲームのダンス技術とは別。 |

## 2. 現行v0.8との比較（実ファイルから確認）
- avatar.js world(): 骨格の回転のみ親子で合成。ワールド位置、接地・速度・支持足情報は計算しない。
- makeRig(): 対応骨の総数18以上だけを検査。左右の脚・膝・足が全部揃うことは保証しない。hips高さの比だけで移動量を調整。
- apply(): 基準姿勢との差分回転を転送しhipsを移動。接地の位置拘束・両脚IK・床高さ・骨盤到達距離・膝方向の補正がない。モデルのVRMバージョン別の符号処理は明示されない。ただし片足に見える具体的な原因は座標測定なしでは確定できない。
- library(): 4フレームの窓と4フレームの線形/球面補間で振付を作る。AI推論はない。元プロジェクトの連続32フレームそのものではない。
- animate(): 2拍ループ、0.13秒の姿勢ブレンド。速度連続性・接地連続性を保証しない。ロードしたidle.jsonは再生に使われずgrooveで待機。
- event(): 単一modeを方向ごとに更新するだけ。成功を2つ同時に受けると最後のイベントが上書きする。専用の両足複合動作なし。
- index.html grade(): id,lane,grade,tだけを送信。譜面上の時刻とノーツIDがないため同時押しを確実にまとめられない。ゲーム判定は別々のノーツを採点。
- 現行4方向の割り当てに含まれる固有振付は11種類（待機grooveを含めて12種類）。待機と成功時の動作を区別する。

## 3. 実コードから抽出して実行した小規模テスト
現行avatar.jsのlaneMoves/createController/eventを抽出し実行（ブラウザ描画ではない）。
| 入力 | 実測結果 | 評価 |
|---|---|---|
| 左成功 t=1 | mode=steptouch | 振付選択は動作 |
| 同時刻に右成功 t=1 | mode=steptouch、phaseOffset=0.5 | 左右を合成せず単一modeを上書き。両足複合処理なし |
| MISS t=1.1 | mode=groove、until=-Infinity、combo=0 | 状態遷移は動作。実際の足接地・動作中断映像は未検証 |
| 4レーン振付定義 | 固有11種 | grooveを除く成功時の種類 |

## 4. 次に試作する処理の技術的根拠（実装案）
入力→音声時計基準判定→同一譜面時刻のイベント集約→入力と支持足に応じた目標姿勢→全身遷移生成→VRM正規化骨格→左右独立接地補正→骨盤位置補正→両脚IK→描画・測定。

- 足: 左右の股関節、膝、足首、つま先を別チェーンとし、接地開始位置を各足独立に保存。両足支持・片足支持・離地を区別。Motion Matching/GenoViewのロック/解除と二骨IKを参照。Beat Bricks footlock.pyは腰を動かさずXZのみ固定するため、床のYと骨盤調整は別処理が必要。
- 全身: Beat BricksのSOMA遷移、threejs-osc-danceの上下半身トラック合成、公式VRMの基準座標変換を組み合わせる。上半身加算が接地を壊さないことを検証する。
- 待機: 腕を下げたrelaxed_stanceとgrooveの膝/腰/胸/腕/頭連動、StepMania warmupを比較。左右重心移動と足の接地を実測し、直立状態や片足偏重を除外。
- MISS: 生成要求の世代番号を更新し、古い非同期結果と予定セグメントを無効化。現在姿勢から待機へ移る。元Beat Bricksのpump()は未入力でも継続するためそのまま使わない。
- 同時押し: 譜面上の同一行を識別し複合目標姿勢を選ぶ。片足の動作を上書きする現行方式を避ける。
- 同期: StepFeverの仮想音声時計テスト、拍ごとの速度調整、MotionBricksの着拍スケジューリングを参照。AI推論完了まで反応を遅らせない方法は試作で検証する。
- 評価: 左右別足首/膝/肩/肘の3D移動距離・角変化、接地中の水平滑り、床貫通、支持基底と重心の関係、参照動作との角度/位相差を計測。録画による見た目の検査を別に実施する。

## 5. 判定と未検証事項
全23資料に技術上の用途を割り当て、主要関数の内部処理と現行コードを比較した。今回の実行テストは状態選択のみ。23資料のデモ実行、SOMA→VRM転送の数値照合、左右脚の実軌跡、CMU原本の比較、全身ダンスの目視は未実施。工程03以降の比較・試作・実動作検証を済ませるまで実装の合格を主張しない。今回、ゲーム本体は未変更。
