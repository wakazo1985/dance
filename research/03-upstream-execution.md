# 工程03：公開コードの比較・動作確認（第1回）
実施日 2026-12-11。目的：工程01・02で調査したコードの動作を、元コードを変更しない状態で実行し、現行ゲームの不足に対する技術候補を絞る。ゲーム本体・楽曲・難易度・採点・操作・ロードマップ・既存公開設定は維持する。

## 1. 実行証拠
[GitHub Actions run 48734559348](https://github.com/wakazo1985/dance/actions/runs/48734559348)。調査用workflow .github/workflows/research-03.yml を追加。commit 1baaab211e209e93b71ca5c7a574a17226739af9。Ubuntu、Node 24、必要な依存を導入し、各元リポジトリを固定コミットで取得してテストを実行。4ジョブすべて成功、各ジョブで git diff により元のts/js/py/htmlの変更なしを確認。既存Pages workflowはmainのpushに反応するため、調査用ファイルの追加でも別の公開処理が起動する。ゲームコード・公開設定を変更したわけではない。

| 対象 | 固定commit | 実行コマンド | 結果・ログ |
|---|---|---|---|
| VRM Game Starter | b14c236fd8150855348ad085b7820c298eac4b30 | npx vitest run test/FootIK.test.ts | 6/6 [job](https://github.com/wakazo1985/dance/actions/runs/48734559348/job/149811698828) |
| three-ws-motion | b989e14bcf8544591622f40fb439d1a3123eeec3 | npm test | 54/54、10 suites、失敗0、skip0 [job](https://github.com/wakazo1985/dance/actions/runs/48734559348/job/149811698865) |
| StepFever | bfc323222aae35bbc9a35c7ec2ab7ccf3d0a9268 | npx vitest run tests/judgment.test.ts tests/conductor.test.ts tests/timing.test.ts | 65/65（16+30+19） [job](https://github.com/wakazo1985/dance/actions/runs/48734559348/job/149811698708) |
| Walk Cycle Animation | 905d9f5acc7dc7c29f9e77995a2dba1039feb92e | python analysis/check_dance.py（Chromium） | 3ダンス×6基準=18/18 [job](https://github.com/wakazo1985/dance/actions/runs/48734559348/job/149811698299) |

単体テスト計125/125。ダンス品質基準18/18は別集計。これは上流コードの結果であり、STEP//DRIVEの完成・統合合格ではない。

## 2. 実際のダンスの数値比較
Walk Cycle Animationのブラウザテストのログから転記。Lは元プロジェクトの脚長で正規化した長さ。値はログの丸め精度であり厳密な0を保証しない。元の描画は2Dで、VRMでの実測ではない。
| スタイル | BPM | 拍/周期 | 接地サンプル数 | 継目超過 | 足滑り L/s | 床貫通 L | 接地切替超過 L | 腰位置誤差 L | 非有限値 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Charleston | 185.02 | 4 | 17751 | 0 | 0.0 | -0.0 | -0.00034 | 0.0 | 0 |
| Salsa | 82.25 | 4 | 25126 | 0 | 0.0 | -0.0 | -0.00034 | 0.0 | 0 |
| Indian | 77.09 | 1 | 24001 | 0 | 0.0 | -0.0 | -0.00005 | 0.0 | 0 |

全スタイルで seam/slip/floor/pop/waist/nan がok、ブラウザpage errorsは空配列。現行avatar.jsには同等の左右足・床・遷移の検査がない。VRMの左右の足首・踵・つま先を別に測り、同等の検査を作る。上流サルサの82.25は前回60_01の82推定と近いが、別の素材・区間を含むので同一テンポ確定ではない。

## 3. 追加実行：PULSEGRIDの譜面生成
元のjs/chart.js blob 5ddfed1b151a66566f9d7812c6bab2da33ce7e90 を取得。実行環境でES moduleのexport指定のみ除いて元関数を評価し、合成イベント32拍（16分のlead、4分のkick、裏拍のsnare、8分のarp）を入力。元の楽曲そのものではない。3BPM×3難易度の9ケースを検査。
| BPM | EASY | NORMAL | HARD |
|---|---:|---:|---:|
| 120 | 32 | 97 | 131 |
| 150 | 32 | 83 | 130 |
| 174 | 32 | 83 | 113 |
全9ケースでレーン範囲外0、時刻非有限0、16分グリッド外0、時刻逆転0。同時押し最大数EASY 1、NORMAL/HARD 2。判定テスト入力 [-.141,-.14,-.09,-.045,0,.045,.09,.14,.141] 秒→[MISS,GOOD,GREAT,PERFECT,PERFECT,PERFECT,GREAT,GOOD,MISS]。現行5難易度・判定幅は変更せず、密度/同時押し制約の設計とテストに参考利用。

## 4. 追加実行：Beat Bricks Liveの全身モーション入出力
固定commit 37e82202319dab6cfab775fae4d7a52eed41441a の web/motionbricks.js と web/skeleton.json を取得。ES module exportだけ除去して実際のMotionBricksSOMAクラスを実行。実骨格77関節、モデル対象30関節。基準姿勢4フレーム、目標姿勢1フレーム（腰x+0.14、LeftLegとRightArmの回転を0.4rad）、allowedTokens=[9] をencode。人工の推論出力（64×366 float、単位回転、接地[1,0,0,1]）をdecodeし始終点を比較。
| 項目 | 実測 |
|---|---|
| 骨格数 | 77 |
| モデル関節数 | 30 |
| 入力テンソル | 7種、全要素有限 |
| local_poses shape | [1,8,267] |
| 出力フレーム | 30（4×9−6と一致） |
| 開始姿勢最大誤差 | 4.768407961680544e-7 |
| 終了姿勢最大誤差 | 4.768407961680544e-7 |
| 接地データ先頭 | [1,0,0,1] と入力一致 |
| 出力非有限値 | 0 |
誤差は局所位置のユークリッド距離・符号同値な単位クォータニオンの距離の最大。これはモデルの入出力処理のテストであり、ONNXモデル推論・GPU性能・実際のダンス生成を検証したものではない。

## 5. 比較に基づく採用候補
- VRM Game Starter：6つのIKの数値検査が成功。VRM用の両脚IK・膝・足首の補正候補。水平接地固定は別処理が必要。
- three-ws-motion：54テスト成功。全身の骨長、両脚接地、骨盤下降、体幹・重心、ループ・クォータニオン検証に利用。独自の参照骨格での結果なのでVRM変換の追加試験が必要。
- Walk Cycle Animation：CMU由来の実ダンス3種について描画サンプラーによる検査が成功。左右独立の接地・足の滑り・ループ境界を評価する基準として使う。2D実装をそのまま3Dへ移植しない。
- StepFever：65テスト成功。音声時計に基づく判定・MISS・停止と再開の基準として利用。
- PULSEGRID：音に対応した譜面を作る処理が9ケースで動作。現行の5難易度を維持したうえで譜面検証に利用。
- Beat Bricks Live：SOMAの入出力・端点補正が動作。ONNXモデルを用いた実推論は未確認。MISS後の自動継続を禁止する制御を別に検証。

## 6. 残作業・判定
工程03第1回は主要6プロジェクトの実コード検査を実行した。工程01/02で挙げた全資料の実行確認が済んだわけではない。StepMania、Godot/Unity系、threejs-osc-dance、公式VRM/VRMA、Motion Matching/GenoView、Groovy/JustMove/Clone Dance、NVIDIAの実推論、Ekza等の独立実行は未実施。threejs-osc-danceの公開ページは取得したがアニメーション操作は未実施。PULSEGRID公開ページは通常WEB取得不可、実コードを直接検査した。利用許諾調査は今回の工程目的に含めない。工程03全体は未完了と判定する。本実装へ進まない。

## 7. 第2回・第3回実行（2026-12-11）

### 実AIモデルと公式テストの再検証
[初回03B](https://github.com/wakazo1985/dance/actions/runs/48735668310) / [再検証03B](https://github.com/wakazo1985/dance/actions/runs/48736004176) / [03C実行](https://github.com/wakazo1985/dance/actions/runs/48735948996)。
03B初回は元のテスト自体は全合格したが、npm installが元のpackage-lock.jsonのバージョン表記を0.3.0から0.3.1へ変更し、変更なし検査で失敗した。03Bの調査専用workflowのみnpm ciに修正し、再実行で3ジョブ全て成功した。元のアルゴリズム・テストは変更しない。

| 実行対象 | 結果 |
|---|---|
| pixiv three-vrm 52e006029a3180f004a3fcbcdbfe2cb8ee193d89 | 16ファイル、119テスト合格、2 TODO（未実装・合格に含めない） |
| Groovy 7aebdba8cc4a94251598a973e6e6996350df1300 | scoring/pose 7ファイル、86/86合格 |
| Beat Bricks Live 37e82202319dab6cfab775fae4d7a52eed41441a | test_port、test_beats、test_model 全合格 |
| ONNX fp16 モデル | SHA256 6c9f78e23decbda8e1cfd1b0cc96980ea4b24b3ca2c808d03b058f48f82fc9ef、7トークン一致、Pythonとの最大位置差1.1cm（元基準3cm未満） |
| CPU実推論 | 初回262ms、再検証150ms（各ウォームアップ後1回、分布や利用者PCの性能を保証しない） |
| JS/Python encode差 | 最大6.6e-5（許容2e-4） |
| JS/Python decode差 | 位置6.0e-7 m、端点補正後7.7e-7 m（参照出力入力時） |
| beat検出 | 100 BPMの原曲から99.4 BPM、38拍の着拍時刻差中央値7ms |

前回の125件と今回の119+86件で単体テスト330件合格（再実行分を重複集計しない）。Beat Bricksの検査は別集計。CPU推論時間は100msの反応開始目標を超えるため、描画初動と推論結果を分離する設計を試作する。

### 公式VRMAローダーで実モデルを比較
[03C vrma-dance job](https://github.com/wakazo1985/dance/actions/runs/48735948996/job/149816293508) / [測定JSON・スクリーンショット4枚のZIP](https://github.com/wakazo1985/dance/actions/runs/48735948996/artifacts/16497370147)。
three 0.180.0、@pixiv/three-vrmおよびthree-vrm-animation 3.5.3。VRM0 AvatarSample_AとVRM1公式Constraint_Twist_Sample、CMUの2本（固定open-vrma revision）を組み合わせ、公式loader・createVRMAnimationClip・AnimationMixerでChromium上の実際の骨格に適用。30Hzでサンプリング。4条件全合格。独立した比較ハーネスでありゲーム本体の変更ではない。

| VRM | CMU | サンプル | 左足累積移動 m | 右足累積移動 m | 左大腿最大角変化 度 | 右大腿最大角変化 度 | 左上腕最大角変化 度 | 右上腕最大角変化 度 | 非有限値 |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 0 | 60_01 | 559 | 19.238 | 18.027 | 110.86 | 99.28 | 143.53 | 120.94 | 0 |
| 0 | 60_02 | 524 | 19.816 | 17.997 | 103.18 | 68.48 | 157.47 | 150.59 | 0 |
| 1 | 60_01 | 559 | 19.655 | 18.322 | 110.86 | 99.28 | 143.53 | 120.94 | 0 |
| 1 | 60_02 | 524 | 20.471 | 18.527 | 103.18 | 68.48 | 157.47 | 150.59 | 0 |

合計2166サンプル、各23トラック。測定した足の累積移動はワールド空間であり腰・ルートの移動も含む。足だけの動作量と誤認しない。大腿・上腕の局所回転変化により両側の独立した回転を確認した。足裏・接地中の滑り・床貫通、服/髪の貫通、動作自然さ、元ASF/AMCとの差は未検査。スクリーンショットは保存したが目視検査を実施したとは報告しない。測定は参照再生であり入力連動の実装ではない。

### Beat Bricks Liveの元ゲームを実ブラウザで実行
[original-game job](https://github.com/wakazo1985/dance/actions/runs/48735948996/job/149816293049)。元のtest_game.mjs --stages 0を使用。Chrome・WASM×4・Web Worker・実ONNX。Rainbowステージ1つとモデル障害復旧テスト。
| 実測 | 結果 |
|---|---|
| 拍上の入力成功 | 17/17 |
| AI生成セグメント | 26 |
| 最長の静止 | 0.03秒 |
| 連続フレームの腰の最大移動 | 9.4cm（元基準15cm未満） |
| 障害注入後 | 再起動1回、status ok、再開後AI生成16件 |
| ブラウザ例外 | 0 |
元の9チェックは合格。元ゲームは対戦要素があり入力がなくてもAIモーション生成を続けるため、そのままのゲーム仕様は採用しない。全6ステージ中1ステージのみを実行。MISS即割込み・単独プレイ・VRM転送は別検証を要する。

### 他の元コードを直接実行した比較
- JustMove game.js blob 20639b372100c339cf90459af71bce8b6f0ff847 の landmarksToAvatarOpts を抽出して合成ランドマークを入力。左足首のみ変化→左出力0.2147217、右出力0。右のみ変化→左0、右0.2147217（正規化2D座標の差）。左右の独立性を確認。実カメラ/3D適用未検査。
- threejs-osc-dance index.html blob 246ee3b81f53efe15d78610793ac9c2d8dfcadb0 の calculateTimescale を実行。2.4秒クリップを4拍に合わせ、120/150/174 BPMで速度1.2/1.5/1.74、再生長2/1.6/1.37931秒、理論誤差最大2.22e-13ms。計算式の確認であり実際のレンダリング着拍測定ではない。

### 進捗
第1回6件に追加し、公式VRM/Groovyの元テスト、Beat Bricksの実推論と元ゲーム、JustMoveの関数、threejs-osc-danceの拍速度計算を実行した。公式VRMA適用は4条件を完了。残るStepMania/Godot/Unity系・Motion Matching/GenoView・Ekza・Clone Dance等の実行検証は未完。工程03全体を完了とはしない。ゲーム本体・既存公開設定は変更せず、03B/03Cの調査ワークフローと報告を追加した。既存のPages workflowはmainのpushで別途起動する。

## 7. 第2回追加実行と再検証（2026-12-11）
### MotionBricksの実モデル
[実行ログ](https://github.com/wakazo1985/dance/actions/runs/48736479019)、[workflow](../.github/workflows/research-03-model.yml)。上流Beat Bricks Live固定commit 37e82202319dab6cfab775fae4d7a52eed41441a を取得、元の npm test および npm run test:model を変更せず実行。ONNXモデル SHA256 6c9f78e23decbda8e1cfd1b0cc96980ea4b24b3ca2c808d03b058f48f82fc9ef。
- port 11/11、beat 2/2、model 2/2 合格。Python参照とのencode最大差6.6e-5、decode位置差6.0e-7m、端点補正後7.7e-7m。
- 実fp16 ONNX CPU推論、7 tokens、22 frames。公式Python参照との最大位置差0.011m（許容0.03m）、ウォームアップ後の1回181ms。反応開始100ms目標はこのCPU推論の完了待ちでは達成できない。反応と推論を分離する設計が必要。ブラウザWebGPU/WASMの速度、連続推論の分布、ゲーム連動は未測定。
- 100BPMのテスト音源で99.4BPM、38拍の誤差中央値7ms。これは上流のテスト音源であり現行3曲の結果ではない。

### 元モーションのFK測定
Beat Bricks Liveの固定commitからmoves.bin（blob c505e41d8066e0a7736418028a66e4a529e217bf、206976バイト）と骨格、定義を取得。元のMotionBricksSOMA.fkを実行、各振付4窓×4フレームの16標本を測定した。補間前の離散標本であり、床の貫通・接地判定ではない。単位m。
| 振付 | 左足上下範囲 | 右足上下範囲 | 腰左右範囲 |
|---|---:|---:|---:|
| groove | .0102 | .0102 | 0 |
| shaku | .0061 | .0061 | 0 |
| azonto | .0054 | .0054 | 0 |
| legwork | .2837 | .2837 | .2000 |
| steptouch | .0277 | .0278 | .3600 |
| zanku | .0061 | .3101 | .0600 |
| hips | .0273 | .0268 | 0 |
| handsup | .0075 | .0075 | 0 |
| low | .0142 | .0142 | 0 |
| pop | .0054 | .0054 | 0 |
| kick | .2499 | .2499 | .1200 |
| wave | .0047 | .0047 | 0 |
待機grooveには骨盤左右移動がない。zankuは右脚主体。両脚が同時に大きく動くこと自体をダンスの合格条件にはせず、左右の支持切替と参照意図との一致を検査する。

### 公式VRMAローダーによるVRM 0.x/1.0への転送
[workflow](../.github/workflows/research-03-vrma.yml)。公式three-vrm/three-vrm-animation 3.5.3、three 0.184.0、Chromium。現行ゲームのコードを使わず独立した検査ページで公式のcreateVRMAnimationClip、AnimationMixer、vrm.updateを呼ぶ。
- 1回目 [48736631899](https://github.com/wakazo1985/dance/actions/runs/48736631899) はPlaywright 1.56.1がUbuntu 26.04非対応で停止。
- 2回目 [48736739544](https://github.com/wakazo1985/dance/actions/runs/48736739544) はUbuntu 24.04へ変更し素材取得成功、ブラウザ初期化タイムアウト。
- 3回目 [48737041210](https://github.com/wakazo1985/dance/actions/runs/48737041210) は依存をesbuildでbundleしエラーログ追加、4/4合格、page errors 0。素材は同じものを使い、検査基準は維持した。
- VRM0は現行と同じAvatarSample_A、VRM1はpixiv公式Constraint Twist Sample。CMU由来60_01/60_02のVRMA、23トラック。30Hzで実骨格のワールド座標と回転を採取。
| モデル | 素材 | 標本数 | 左足累積移動m | 右足累積移動m | 左手累積移動m | 右手累積移動m | 腰累積移動m | 非有限値 |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| VRM0 | 60_01 | 560 | 19.299 | 18.031 | 21.992 | 21.413 | 14.072 | 0 |
| VRM0 | 60_02 | 525 | 19.821 | 18.000 | 23.340 | 22.195 | 14.109 | 0 |
| VRM1 | 60_01 | 560 | 19.721 | 18.326 | 21.416 | 20.664 | 14.259 | 0 |
| VRM1 | 60_02 | 525 | 20.476 | 18.529 | 22.682 | 21.533 | 14.297 | 0 |
計2170姿勢標本。左右股関節・膝・足首・上腕・肘・腰の必須11骨に回転変化あり。累積移動距離は全再生時間にわたる値で、足を上げた高さではない。世界座標移動にはルート移動も含まれる。接地時滑り・足裏貫通・元ASF/AMCとの時系列一致・映像の自然さはこの試験では未検証。証拠画像とJSONは上記成功runのartifact vrma-retarget-evidenceに保存。画像を目視したとは主張しない。

### 工程03の残り
実際のONNX推論と公式VRMA転送の未検証は解消。StepMania・Godot/Unity系・Motion Matching/GenoView等の実行比較、元ゲームの全身座標比較、ブラウザ推論速度は未完了。ゲーム本体を変更せず、未実行項目を合格にしない。工程03全体は未完了。

## 8. 第3回：現行ゲームとの実測比較
[検証実行](https://github.com/wakazo1985/dance/actions/runs/48738239665)、[検証コード](../.github/workflows/research-03-browser.yml)。ゲームファイルを一時ディレクトリへコピーして、計測関数のみ付加。esbuildで同じ描画処理をbundleし、既存リポジトリのゲームコード自体は変更しない。使用依存three 0.180.0、three-vrm 3.5.3。元ゲームのCDN指定はthree-vrm@3のため、CDNの最新解決版と同一であることまでは保証しない。
### 現行VRM0の12振付
[成功ジョブ](https://github.com/wakazo1985/dance/actions/runs/48738239665/job/149823837822)。元のapply・sample関数を使用し、1周期121姿勢×12=1452姿勢。非有限値0。SOMAからの身長比0.9397141854631066。下記は生骨の足首Y最大−最小と骨盤X最大−最小（cm）。
| 振付 | 左足 | 右足 | 骨盤左右移動 |
|---|---:|---:|---:|
| groove | 1.85 | 1.85 | 0 |
| shaku | .96 | .96 | 0 |
| azonto | .84 | .84 | 0 |
| legwork | 24.77 | 24.77 | 18.79 |
| steptouch | 2.28 | 2.29 | 33.83 |
| zanku | .96 | 26.78 | 5.64 |
| hips | 1.14 | 1.22 | 0 |
| handsup | 1.23 | 1.23 | 0 |
| low | 2.90 | 2.90 | 0 |
| pop | .84 | .84 | 0 |
| kick | 19.97 | 19.97 | 11.28 |
| wave | .72 | .72 | 0 |
grooveの骨盤左右移動ゼロとzanku右足主体は元SOMA標本でも見られ、現行VRMに適用後も再現。左右足の運動自体はlegwork・kick等で確認でき、全振付が片足のみ動くとは言えない。元16標本と現行121標本は密度が異なるため、誤差率比較には同じ位相を使用する必要がある。接地時足裏滑り、床貫通、主観的自然さの検証ではない。
### 全15譜面と状態制御
現行index.htmlのchart関数、avatar.jsのcreateController・eventを取得し、3曲×5難易度を実行。各曲のノーツ数48/96/120/204/264、計2196。時刻逆転0、範囲外0、同時刻同レーン重複0。難易度4は1曲12、5は24同時押し、総108。同時刻に各イベントを順に渡すと108/108で単一modeのみ保持し、複合状態なし。成功イベント2196/2196はgroove以外のmodeと有効期限を設定。各時刻群で成功後にMISSを与えた2088/2088はgrooveへ戻りcombo=0。これは状態制御のみの検査で、実プレイや実際の画面の連動を確認したものではない。
### JustMoveの左右分離
game.jsのlandmarksToAvatarOptsをそのまま抽出して実行、合成2Dランドマークの左膝・足首のみを変更すると左脚出力の最大変位0.1234114、右脚0.02。逆の入力で左右も反転。両腕出力は不変。反対脚も0.02移動した理由は共通のしゃがみ判定で股関節基準高さが変わるため。独立した左右入力と共通骨盤の影響を分けて検査すべき。これは合成2D入力でありVRMのIK検査ではない。
### 残項目
上流ブラウザAIの実行は同一runのbrowser-aiジョブで結果未確認。その他の未実行資料と接地・目視検査が残る。工程03全体は未完了。調査workflow追加はmain pushなので既存Pages workflowも起動するが、ゲームコードと既存公開設定は変更しない。

### ブラウザAIの実行結果（第3回の追記）
[成功ジョブ](https://github.com/wakazo1985/dance/actions/runs/48738239665/job/149823837433)。Beat Bricks Liveの元テストを変更せず `node tests/test_game.mjs --stages 0` を実行。WASM 4スレッドでWeb Worker上の実ONNXモデル起動成功。Rainbowステージの22秒検査、17/17成功入力、17 AIセグメント、最大腰位置変化1.3cm/フレーム、最長静止0.03秒、ステージクリア。障害注入後1回再起動、7 AIセグメント、最長静止0秒、ページエラー0。全10検査合格。対戦相手スコアも元テストでは合格だが、今回のゲームに対戦機能は不要。上流のステージ0のみ実行し、残り5ステージは未実行。元のテストはWASM推論の実行を証明するが、個々の推論時間の分布や入力から画面反応までの遅延は測定していない。元ゲームの自動継続やMISS動作は移植しない。

## 9. 第4回：WASM推論速度・接地候補の実測・MISS比較
[検証実行](https://github.com/wakazo1985/dance/actions/runs/48738834441)、[検証コード](../.github/workflows/research-03-contact.yml)。両ジョブ成功。既存ゲームのコピーと上流コードを分離して実行した。
### ブラウザ内WASM実推論
Beat Bricks Live固定commitのworker.js、公式fp16 ONNX、元のPython参照データのcontext/targetを使い、4スレッドで順次20回生成。すべて7 tokens、22 frames、非有限値なし。初期化9341.555ms（モデルは事前にローカル配置、インターネットからの初回ダウンロード時間は含まない）、warmup報告663ms。
| 指標 | 最短ms | 中央値ms | 平均ms | 95パーセンタイルms（nearest rank） | 最大ms |
|---|---:|---:|---:|---:|---:|
| ONNX session.run | 447.795 | 599.440 | 604.575 | 700.945 | 724.680 |
| Worker要求から応答 | 457.950 | 611.668 | 619.784 | 744.625 | 749.805 |
100ms反応目標に対して推論待ち方式は不適合。全20回の応答は100ms超。最初の入力への反応は事前準備した全身動作で即時に出し、生成は非同期、MISS時の世代番号で古い結果を無効化する設計を工程05で検討する。これは共有CI CPU上のWASM測定で、利用者のPCやWebGPU速度の測定ではない。
### 元SOMAと現行VRM0の足首位置比較
12振付×121位相の同一標本を使い、元SOMAの足首最低高さ+2.5cm以内、水平速度0.15m/s未満（60Hz相当の標本差）を接地候補と仮定。3標本以上続く区間内の始点からの最大水平変位を比較。踵/つま先/足裏メッシュではなく足首の近似検査。実際の接地は別途検証が必要。
| 振付 | 左/右候補標本 | 元左/右最大変位cm | VRM左/右最大変位cm |
|---|---:|---:|---:|
| groove |120/120|2.15/2.23|3.20/3.18|
| shaku |120/120|0.96/0.96|2.09/2.09|
| azonto |120/120|2.56/2.75|2.48/2.38|
| legwork |7/7|0.90/0.90|0.84/0.84|
| steptouch |21/21|2.76/2.76|2.96/2.96|
| zanku |91/60|2.64/0.96|2.75/2.09|
| hips |0/0|測定不能|測定不能|
| handsup |120/120|1.15/1.15|2.48/2.48|
| low |94/94|2.65/2.31|3.65/3.72|
| pop |120/120|0.88/0.88|1.90/1.90|
| kick |58/58|3.98/4.27|3.74/4.02|
| wave |120/120|0.78/0.78|1.69/1.69|
非有限値0。最大観測変位4.02cm、Hip Swayは候補0のため判定不能。現行の待機grooveは元標本より足首変位が増える。5cm以内の目標をこの足首近似だけで合格とはしない。床と靴底の位置や接地タグ、意図的スライド、支持脚、重心の検査が残る。
### Dance Duelの入力・MISS比較
main.jsの元関数updateNotes/handleInput/switchAnimationWithDuration/switchAnimationを抽出実行。DOM、通信、時計、AnimationActionをテストダブルに置換し状態のみを検査。成功時mode=dance、combo=1、score=100、期限10000ms。誤キーMISSおよび期限切れノーツMISSの両方でcombo=0だがmode=dance、期限10000msを維持。したがって元のMISS処理は要求を満たさない。元コードは参考とし、現行のMISSによるgroove復帰を維持・強化する。これは画面や対戦実行ではない。
### 判定
今回のWASM推論計測は完了。足首の近似検査は11/12振付で測定、1振付判定不能。残りは接地/足裏・目視、全公開コードの実行比較（元エンジンが異なる資料は対象関数レベルの検証を含む）。工程03は全件完了していない。既存ゲームは変更しない。

## 10. 第5回：追加上流テスト、靴メッシュの検査、画像目視（2026-12-11）
### 公開コードの追加実行
[run 48740186753](https://github.com/wakazo1985/dance/actions/runs/48740186753)、[workflow](../.github/workflows/research-03-remaining.yml)。3ジョブ成功。
- Groovy固定commit 7aebdba8cc4a94251598a973e6e6996350df1300 の tests/unit/scoring を実行、6ファイル73/73合格。元src/testsの差分なし。
- Motion Matching固定commit 57b7250e0d34a4e456a34d47e24c2f05fdcc711e の controller.cpp から contact_reset/contact_update/IK関数群を抽出し、元spring.h等でC++コンパイル。左右2状態を独立させ、左接地・右離地、120ステップの収束、左右切替、過大移動時解除を実行。接地収束誤差表示0.00000000m。テストで呼び出したのはcontact_reset/updateであり、ik_two_boneの動作や元GUI全体は未検証。
- Dance Duel固定commit 2eeb972f07799a1841160819b04cc080a2d097ea のnpm run build成功（1.20秒）。前回の抽出関数MISS比較とは別。全ゲームの通信・描画テストではない。
### 靴の最低部のメッシュ検査
現行ゲームのコピーにだけ計測を追加。[workflow](../.github/workflows/research-03-sole.yml)。最初のrun 48740011510 は靴底候補不足、run 48740280928 はスキン行列更新後も最低部1.2cmの頂点が不足。描画画像40枚の取得は成功。最低部2.5cmに広げ、[run 48740470757](https://github.com/wakazo1985/dance/actions/runs/48740470757/job/149831192858) で左右各7頂点を選択し、12振付×121標本で検査成功。実メッシュの選択領域による近似であり靴底全体の厳密検査ではない。床Y=-0.006m、床±1.5cmを接地候補、1cmを超える床下を貫通として計数。候補内の最低Y付近の頂点中心の水平変位を測った。
| 振付 | 左/右接地候補数（各121） | 左/右床下1cm超 | 最大貫通cm | 最大水平変位cm |
|---|---:|---:|---:|---:|
| groove |4/4|0/0|0|0.36|
| shaku |0/0|0/0|0|測定不能|
| azonto |0/0|0/0|0|測定不能|
| legwork |0/0|0/0|0|測定不能|
| steptouch |0/0|0/0|0|測定不能|
| zanku |0/0|0/0|0|測定不能|
| hips |54/53|15/12|1.33|26.05|
| handsup |0/0|0/0|0|測定不能|
| low |22/22|0/0|0|4.88|
| pop |0/0|0/0|0|測定不能|
| kick |5/5|0/0|0|5.44|
| wave |0/0|0/0|0|測定不能|
grooveの選択頂点最低部の高さ範囲1.49–4.32cm。8振付で接地候補なし。hipsは床下1cm超が左15/右12標本、最大1.33cm、水平変位最大26.05cm。kickも5cm目標を超える5.44cm。意図的な滑りの判別や最低部の選択範囲の影響は未解決。現行版の接地を合格とはしない。非有限値0。
### 取得画像の目視
- 公式VRMA転送の4枚（artifact 16497960235）をダウンロードして実際に目視。2モデルとも腕・膝の姿勢が変わるが、側面で左右脚が重なる。1時点/素材なので踊りの自然さを合格にはしない。
- 現行版の5振付×8位相の40枚（[artifact 16498268065](https://github.com/wakazo1985/dance/actions/runs/48740280928/artifacts/16498268065)）を一覧にして目視。grooveでは足幅が狭く、両脚が重なって片足に見える位相が多い。legworkとkickでは左右が交互に上がる位相がある。steptouchでは横移動は見えるが足幅が狭い位相がある。zankuは一方の腕と右脚主体で、腕が検査用カメラの画角外に出る位相がある（検査カメラは専用設定なので本番の画角とは区別）。静止画の位相比較であり連続動画目視ではない。
### 工程03の判定
追加実行と現行メッシュ検査、静止画の目視を実施。接地・見た目の欠陥を再現できた。未実行の資料（StepMania、Godot/Unity、GenoView、threejs-osc-dance等の一部コード）は残っており、全資料の実動作確認完了とはしない。既存ゲームの修正は工程04以降に行う。
