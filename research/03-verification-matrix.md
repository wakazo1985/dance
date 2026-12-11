# 工程03 公開コード機能比較・動作確認台帳

範囲：既出23資料、追加8プロジェクト（11ファイル）。ゲーム本体の変更・試作の採用判断は別工程。静的読解、抽出関数の検査、上流アプリの実行、実モデルの描画は別の証拠とする。全ソースの全分岐を網羅したとはしない。

| No. | 資料 | 機能比較・実行証拠 | 残る検証／制約 |
|---|---|---|---|
| 1 | StepMania Player.cpp | [native](https://github.com/wakazo1985/dance/actions/runs/48746161322) 元JudgedRows 20000連続チェック、順不同・リサイズ・リセット、判定窓合格 | 全ゲーム・ホールド動作未実行 |
| 2 | DancingCharacters.cpp | 同上。元BPM計算120/150/174で.9375/1.03125/1.10625 | カメラ・状態機械全体未実行、初拍自動ダンスは要求外 |
| 3 | StepFever | [元テスト](https://github.com/wakazo1985/dance/actions/runs/48734559348) 65/65 | UI全体未検証 |
| 4 | In-the-Browser | 元getMoneyScoreを抽出、50/100→50.00、負値→0 | 実画面・入力全体未実行 |
| 5 | 4koneko | 元RendererをPIXIテストダブルで実行、4レーン・通常/ホールド3部品・消去 | 本物のPIXI描画未実行 |
| 6 | PULSEGRID | [元楽曲・譜面生成48条件](03-pulsegrid-results.json)、10922ノーツ、元4曲＋3テンポ変種×3難度、全件合格 | トラッカーパターン方式でありMIDIファイル取込ではない。音声実再生・UI未検査 |
| 7 | Dance Game Godot | [検査](https://github.com/wakazo1985/dance/actions/runs/48747570085) [再実行成功](https://github.com/wakazo1985/dance/actions/runs/48747809832) Godot3.5.2で元GDScriptを実行、1・2回目MISS継続、3回目停止 | 1MISS即待機の要求とは異なる。元ゲーム全体は未実行 |
| 8 | Yakuza Dancing Game | [再実行成功](https://github.com/wakazo1985/dance/actions/runs/48747809832) 元C#の切替、3種中Dance3を指定する範囲外バグ再現 | [補正版検査](https://github.com/wakazo1985/dance/actions/runs/48748236781) 合格（振付数0–10、拍飛び100回、イベント解除）。Unity APIダブル、実描画なし |
| 9 | Dance Duel | [ビルド](https://github.com/wakazo1985/dance/actions/runs/48740186753) 成功、元関数抽出で成功・誤キー・期限切れを確認 | MISSでダンス継続、通信と描画未検証 |
| 10 | threejs-osc-dance | 元calculateTimescale 120/150/174で1/1.25/1.45（2秒4拍）、[実レイヤ6/6](https://github.com/wakazo1985/dance/actions/runs/48764492141) | VRM上の合成、MISS即停止は未検証 |
| 11 | Beat Bricks Live | [元ブラウザ](https://github.com/wakazo1985/dance/actions/runs/48738239665) 10/10、[推論速度](https://github.com/wakazo1985/dance/actions/runs/48738834441) 20/20、12振付座標 | [全6ステージ](https://github.com/wakazo1985/dance/actions/runs/48750374021/job/149864336608) 元E2E全合格（5ステージ全入力成功、Icarusは仕様上11/16、AI再起動1回・復旧後7生成）。 [元footlock.pyとNVIDIA CPU IK](https://github.com/wakazo1985/dance/actions/runs/48749776737/job/149862362281) 実行成功、合成6cm滑り→0.0212cm残差、12振付すべて平均滑り減少。ただし接地ラベル推定・SOMA骨格、VRM靴底とは別 |
| 12 | NVIDIA MotionBricks | [公式モデル](https://github.com/wakazo1985/dance/actions/runs/48736479019) Python参照と比較、22frames/7tokens 最大1.1cm | Python全エンジン・GPU未実行 |
| 13 | Motion Matching | [元接地関数](https://github.com/wakazo1985/dance/actions/runs/48739706710) 3/3 | [元IK関数](https://github.com/wakazo1985/dance/actions/runs/48749895741) 120目標合格、最大到達誤差0.000000517m、骨長維持。GUI全体未実施 |
| 14 | GenoView/Foot Locking | 同上、元接地関数3/3 | [元IK関数](https://github.com/wakazo1985/dance/actions/runs/48749895741) 120目標合格、最大到達誤差0.000000354m、骨長維持。GUI全体未実施 |
| 15 | three-vrm | [元テスト](https://github.com/wakazo1985/dance/actions/runs/48736004176) 119合格、2 todo | 全モデル・全機能を保証しない |
| 16 | VRMA loader | [VRM0/1×2素材](https://github.com/wakazo1985/dance/actions/runs/48737041210) 4/4、2170姿勢 | 足裏と動画品質未確認 |
| 17 | VRoid公式 | モデル選定の仕様資料、VRM0実モデル取得・読み込み確認 | 実行コードなし |
| 18 | CMU | 実サルサ素材由来VRMA 2本を比較に使用 | 元ASF/AMCとVRMAの一致未検証 |
| 19 | open-vrma | 2本バイナリ取得、ハッシュ記録、公式loaderで実行 | データセット全体未検査 |
| 20 | Groovy | [元テスト](https://github.com/wakazo1985/dance/actions/runs/48736004176) 86/86、scoringのみ73/73 | 2D評価と3D評価の差 |
| 21 | JustMove | 元landmarksToAvatarOpts、左右脚別合成入力 | カメラ・全ゲーム未実行 |
| 22 | Clone Dance | [元角度関数](https://github.com/wakazo1985/dance/actions/runs/48746161322) 左右角度・可視性合格 | MediaPipe動画検出未実行 |
| 23 | GitHub Pages | [公開ジョブ](https://github.com/wakazo1985/dance/actions/runs/48746726255) 成功 | 公開仕様であり振付コードではない |

## 追加資料
| 資料 | 実行証拠 | 残る制約 |
|---|---|---|
| vrm-game-starter FootIK.ts/test | 6/6 [元テスト](https://github.com/wakazo1985/dance/actions/runs/48734559348) | ダンス接地とは用途が異なる |
| ecctrl-vrm FootIK.ts | [独立実行](https://github.com/wakazo1985/dance/actions/runs/48748318716) 共通IK6/6、異なる床高の両脚1/1合格 | 合成骨格・地形用、実ダンス接地とは別 |
| three-ws-motion ik.js/compose.js | 54/54 [元テスト](https://github.com/wakazo1985/dance/actions/runs/48734559348) | 実VRM適用とは別 |
| Ekza Studio leg IK E2E | [元E2E](https://github.com/wakazo1985/dance/actions/runs/48748992151/job/149859716561) 1/1合格39.3秒 | 実エディタの両脚IK・骨盤・膝・足回転・undoを検証。実ダンスではない |
| walk-cycle-animation dance_cmu.py/check_dance.py | 3曲×6条件 [Chromium](https://github.com/wakazo1985/dance/actions/runs/48734559348) | 2Dのため3D VRMではない |
| Rhythm-Dance SyncedDancer.cs | [再実行成功](https://github.com/wakazo1985/dance/actions/runs/48747809832) 4方向・通常拍同期成功、拍飛びとイベント解除バグ再現 | [補正版検査](https://github.com/wakazo1985/dance/actions/runs/48748236781) 合格（振付数0–10、拍飛び100回、イベント解除）。Unity APIダブル、実描画なし |
| V2Fun animated-avatar.js | 元関数をThree.js/GLTFダブルで実行、hold/loop/fit、空clip/複数clip/骨なし/高さ異常7条件合格 | 実描画なし |
| EDGE eval_pfc.py | [元関数](https://github.com/wakazo1985/dance/actions/runs/48746161322) 静止NaN、接地0、滑り11.1111。 [補正再検証](https://github.com/wakazo1985/dance/actions/runs/48746726258) 3/3合格、静止0、接地0、滑り11.1111 | Z-up30fps、実ダンスデータとY-up適応未検証 |

## 判定
工程03継続。上流コードの検証結果を、現行ゲームの修正成功と混同しない。不合格の補正試作は検証用に隔離し、本実装は行わない。

## 2026-12-11 追記
初回Unity/Godot検査は環境構築失敗。暗黙System名前空間の無効化、Godot版表示の終了コード・インポート環境を修正して48747809832で2ジョブ成功。これは元コードの不具合の再現を含む成功であり、元の全挙動を合格とするものではない。Unity補正は独立CI内のみ、Godotの3MISSは仕様差として記録する。現行ゲーム・試作ブランチには触れない。
## 足固定・IK追加実行
- Beat Bricks元footlock.pyは初回SciPy不足。依存を修正したrun 48749776737のfootlockジョブ成功。元コードは無変更。左足だけ接地する合成60フレームで最後の位置と固定成立時の位置の差0.00021195m、右脚変化0、骨盤変化0、接地なしは入力完全一致。元12振付の疎な16フレーム窓（高さからの推定接地）平均滑りは12/12低減。Hip Sway 5.1347→3.3917cm/標本、Step Touch 3.2244→1.4243cm/標本。最大区間変位5cm目標との直接比較は禁止。元データは4フレーム窓を連結しており連続フレームと同一ではない。
- Ekza元のPlaywright E2E実行合格。Motion Matching/GenoView元IKを実際にコンパイル・120目標ずつ到達と骨長を確認。
- 既報の画像は取得記録と実際の目視確認を区別する。現行の記録にある目視の裏付けは再取得が必要で、連続動画の自然さは未検証。

## AI生成接地の36条件比較
[実行ログ](https://github.com/wakazo1985/dance/actions/runs/48750374021/job/149864336062)。3BPM×12振付×4窓、144独立セグメント・3744フレーム。モデル自身の4接地信号を用いた元footlock.pyの比較。接地中の最大水平変位5cm以下は141/144セグメント、33/36条件。Hip Swayのみ120/150/174 BPMで19.2526→9.6337/12.8405/12.8405cm、不合格。全144セグメントで補正対象6脚骨以外の局所変換完全一致、NaNなし。別々のセグメントを評価しており全曲連続接地・靴底・映像の保証ではない。
元足固定処理はmax_drift=.18mを超えると固定を解除する。原因切り分けとして同一生成条件で元関数の引数.18/.25/.35/.50mを比較する[独立検証](https://github.com/wakazo1985/dance/actions/runs/48751233444)を開始。接地信号、評価基準5cm、上半身の維持を変更せず骨長も比較。解除閾値を高くすることの安全性・振付維持は別途要確認。結果未確定。工程03継続。

## 楽曲追加・テンポ可変の追加検証
- 元app.js beatTime/beatIndexAt/bpmAtを抽出し、固定30/60/90/120/150/174/200/240/300/61.7 BPMと可変60→120→240→89.5 BPM、16/96/513拍の33条件、27500点の拍位相逆変換を実行。全合格。
- 元beats.jsのdetectBeatsに16秒の既知周期クリック音を入力。相対誤差2%未満は5/10。30→60.09、60→60.09、90→89.11、120→117.46、150→152.01、174→172.27、200→99.39、240→117.46、300→99.39、123.45→123.05。候補選択・正確な拍情報の取り込みが必要。実音楽の認識精度とは区別。
- 元app.js transitionは生成フレーム数をresample(gen,D)で実拍フレーム数に補間してから目標窓を連結する。元resampleとmotionbricks.jsのMBを直接実行、77関節の合成姿勢、10固定BPMと2可変拍列（60→120→240→89.5、100→128段階増速）、922区間。終端位置一致、出力フレーム数一致、最大クォータニオン長誤差3.011e-8。30fps時刻丸めの最大着拍誤差16.544ms。推論速度、実際の着地・描画の精度は別検査。
- [10BPM×12振付×4窓の実モデル検査](https://github.com/wakazo1985/dance/actions/runs/48752193257) は結果未確定。可変テンポの実生成をまだ保証しない。元モデル18〜58フレーム制約と補間を区別し、曲追加時は拍時刻配列を基準とする方式を検討する。ゲーム本体には未適用。

## 足固定解除と可変テンポ追加結果
- [解除距離比較](https://github.com/wakazo1985/dance/actions/runs/48751233444) 18cm:141/144、最大12.8405cm。25/35/50cm:144/144、最大0.7297cm、最大骨長誤差0.01423mm。25cmは試験候補であり、誤接地ラベル時の意図的な歩行を妨げない保証はまだない。
- [可変BPM実モデル検査](https://github.com/wakazo1985/dance/actions/runs/48752904999) 3拍列×12振付×4窓=144/144。最大丸め誤差13.0/13.923/15.161ms。元resampleで指定拍フレーム数に補間した計算上の着拍時刻であり、実際の入力反応や足裏接地の計測ではない。
- [足固定解除検査](https://github.com/wakazo1985/dance/actions/runs/48752978783) 初回失敗。合成脚振りの回転軸がローカル座標で誤っており入力変位が0.00417mしかない。元の世界座標FKで親回転を取得してローカルへ変換する修正をコミットb11e1e2d451b7e3ed47f4abb1c6336cb5efaaa92で実施。10cm以上の振り幅、非支持脚の誤差1e-5m、支持脚0.005m以内を変更せず再検証。結果未確定。

## 拡張テンポ結果・再検査
- [元足固定解除検査](https://github.com/wakazo1985/dance/actions/runs/48753461550) 合格。意図した左脚振り幅0.305416m、接地解除区間で変形0、右支持足水平変位0.000001903m。誤接地状態で40cm移動する合成例は18cm閾値で39.776cm、25cm閾値で27.056cm移動。解除自体は働くが25cmでは12.944cmの移動不足が残るため、誤ラベル時の完全な振付維持は未保証。
- [拡張実モデル](https://github.com/wakazo1985/dance/actions/runs/48752193257) 固定10BPM×12種×4窓=480セグメント、14208生成フレーム。18cm設定468/480合格、109/120条件合格。失敗はhips全10テンポとsteptouch30BPM（12セグメント）。最大水平変位0.236630m。未補間生成時間誤差は最大66.667ms（30/90/150BPM）、実拍に合わせた補間が必要。
- [再検査](https://github.com/wakazo1985/dance/actions/runs/48753664334) 元関数の18/25/30cmを同一480セグメントで比較、接地ラベル・5cm判定・上半身維持・骨長検査は維持。未確定。ゲーム本体未変更。

## 拡張480セグメント再検査と接地判定
- [480セグメント再検査](https://github.com/wakazo1985/dance/actions/runs/48753664334) 合格。18cm設定468/480、最大0.236630m。25cm・30cmとも480/480、120/120条件、最大0.011540m、最大骨長誤差0.000014222m。25cm候補で5cm基準を満たすが、モデル予測接地中のSOMA足首の区間内水平変位であり、実VRM足裏・区間連結の保証ではない。
- [元接地判定](https://github.com/wakazo1985/dance/actions/runs/48755475804) 14合成条件を実行。左右の支持足認識100%、0.5/1秒の脚振り解除100%、3秒40.28%、5秒0%。元の速度閾値0.15m/s未満の床上移動は接地扱い。テスト実行成功と方式の品質合格は区別する。
- [高さ判定との比較](https://github.com/wakazo1985/dance/actions/runs/48755738101) 左右個別に床基準から2.5cm以上上がった足を非接地とする検証用候補。元関数の速度条件を残し、10合成条件を追加。意図的な床上スライドと滑りの区別は未解決。結果未確定。工程03継続、本体未変更。

## 高さ判定・実画像の確認
- [高さ条件の再実行](https://github.com/wakazo1985/dance/actions/runs/48755738101) 合成8脚振り条件で非接地認識100%、支持足認識100%。床高さ別2条件も合格。5秒で0%だった元速度判定が改善。ただし床上の意図的滑走は区別不可、実AIラベルの正しさは未検証。
- 2026-12-11、[現行VRMの描画資料](https://github.com/wakazo1985/dance/actions/runs/48740280928) artifact 16498268065をZIPで取得・展開し、groove/kick/legwork/steptouch/zanku各8枚、計40 PNGを実際に目視。grooveでは左右の足が画角上で重なって見え、膝屈伸中心。legwork/kickでは左右交互に挙上する姿勢あり。steptouchは左右足の間隔が小さく、腰位置が左右に変化。zankuでは上げた腕の先が画面上端で切れる。姿勢静止画であり時間的自然さ・正確な接地・左右の見かけ上の重なりの原因を断定しない。正面・側面を分けた連続描画が必要。
- [公式VRMA比較資料](https://github.com/wakazo1985/dance/actions/runs/48737041210) artifact 16497960235を取得・展開。2モデル×2サルサ素材の4画像を実際に目視。双方とも側面向きのため足の重なりあり、比較画像の向き・カメラを統一する必要がある。元素材の振付が正しく再現されているかを1時点の静止画だけで合格としない。

## 待機姿勢の足幅比較（実測）
[元素材と現行VRMの計測](https://github.com/wakazo1985/dance/actions/runs/48757495762/job/149888588657) 成功。12振付×121位相。肩を結ぶ水平軸への足首間隔の投影を計測。groove元SOMA 0.109084–0.110986m、肩0.327657–0.327660m、比率0.332919–0.338723。VRM 0.003773–0.003986m、肩0.164483–0.164484m、比率0.022939–0.024235。元素材の幅も狭く、VRMへの回転主体のリターゲットで比率が約93%減少。原因候補は元と先の骨格の初期脚位置・骨長・軸差、位置制約なし。個別の寄与は未切り分け。足首間隔であって靴外縁幅ではない。groove骨盤の世界X移動0（既測定）、肩軸への相対投影は元0.003549m幅、VRM0.024094m幅で、意図した支持足間重心移動の証拠ではない。工程03比較記録、本体未変更。次工程の障害再現・原因特定に渡す重要欠陥。位置制約付きリターゲットを比較対象とする。

## 元待機素材の股関節回転方向の訂正
2026-12-11、元skeleton.json blob 8dc66a17e54c4308fa9035874e63c6a185cd1d67とauthor_moves.py relaxed_stanceの世界回転を照合しFK計算。初期脚間0.200084m、膝曲げ後同値、左脚Z軸-3度・右脚+3度適用後0.110846m。元SOMAは左+X、右-X、Y上であるため、この符号は外転ではなく内転。元回転の意図に関する以前の説明を訂正する。約44.6%の足幅減少は元素材内で発生。VRM側の初期脚幅・骨長・股関節回転単独適用・股関節回転除外を比較する独立検査を追加（commit 05f70461584ed10a90067e3c98126d5d990cf2d0）。本体未変更、検査結果未確定。

## 股関節回転の原因切り分け結果
[実VRM検査](https://github.com/wakazo1985/dance/actions/runs/48758142622/job/149890806581) 成功。VRM0初期足首間隔0.0758358094m、元素材初期姿勢適用後も同値。股関節回転だけ適用すると0.0043171499m、groove全体で0.0038259306m、股関節回転除外で0.0758358094mへ戻る。grooveの左足首X=-0.0019164373、右足首X=+0.0019094933、左股関節X=+0.0691501118、右股関節X=-0.0691585029。実際に左右が交差。元SOMA初期足首間隔0.200084m→groove0.110980m、VRM初期0.075836m→groove0.003826m。骨長は適用前後一致。正規化骨格とraw骨格の間隔も一致。従って今回の足閉じはカメラやraw変換の異常ではなく、狭い初期VRMに元の内転を回転差分のみで適用し足位置を拘束しない方式が直接原因。股関節回転の単純除外でも肩幅0.164486mに対し足幅46.1%しかなく、準備姿勢の改善としては不十分。次工程に渡す修正要件：モデル個別の準備足位置・左右の支持足・膝方向・骨盤高さ・足裏接地を独立したIKで制御し、既存の上半身動作を保持。現行ゲームは変更していない。全体重心は未計測。

## 実VRMの位置制約付きIK比較
- [元three-ws-motionのsolveTwoBoneの実モデル検証](https://github.com/wakazo1985/dance/actions/runs/48758620576) 121/121姿勢。元の股関節幅・脚長は変更せず、モデル実測肩幅0.164486112mを左右足首間隔の目標に設定。骨盤を4cm下げて左右8.2243cm往復する合成条件。目標足首位置誤差4.294e-16m以下、膝の前方オフセット最小0.119667m、上半身回転最大差4.215e-8rad、骨長差2.221e-16m。元ソルバの位置計算と実骨長アダプターを用いた結果。自然なダンス・全身重心・靴接地を保証する結果ではない。
- [足裏描画と接地追加検証](https://github.com/wakazo1985/dance/actions/runs/48759097230) 皮膚ウェイトで左右の足頂点を個別抽出し、足裏の最低位置・床貫通・水平移動を測定。正面・側面18画像を保存予定。実測結果未確定。ゲーム本体未変更。

- 足裏接地追加検証の初回結果: 121姿勢、左右各8頂点。最大浮き1.74383cmで1.5cm基準不合格、貫通なし（最小浮き1.36914cm）、最大滑り0.97395cm、足幅16.4486cm。原因は初期姿勢で測った足首と靴底の差が変形後のメッシュでは一致しないこと。各姿勢の変形後の靴底高さを再計測し、足首目標Yだけを最大4回補正する比較検査に修正（commit 817d17e9d7e759bf259092c1c91b62660964ae27）。元合格基準は維持。[再検査](https://github.com/wakazo1985/dance/actions/runs/48759295476) 結果未確定。ゲーム本体未変更。

- [足裏補正再検査](https://github.com/wakazo1985/dance/actions/runs/48759295476) VRM0の121姿勢合格。左右各8頂点、最大浮き0.000098059m、最大貫通0.000099728m、最大水平移動0.009982917m、足幅0.164486112m、骨盤横移動幅0.082243056m。骨長・上半身回転は維持。artifact 16509850634の正面・側面18画像を取得し実際に目視、脚の交差解消・膝屈曲を確認。ただし動作が小さく、全身の自然なダンス・重心は未合格。靴全体でなく抽出した頂点の検査。
- [VRM0/1同一基準比較](https://github.com/wakazo1985/dance/actions/runs/48760053700) 同一のソルバ・靴底補正をVRM0 AvatarSample_AとVRM1 Constraint_Twist_Sampleに適用する行列検査を追加。各121姿勢・18画像。結果未確定。本体未変更。

- [VRM0/1待機姿勢比較結果](https://github.com/wakazo1985/dance/actions/runs/48760053700) 242/242姿勢合格。VRM0足幅0.164486m、最大滑り0.009983m、最大浮き0.000098059m、最大貫通0.000099728m。VRM1足幅0.217112m、最大滑り0.000277085m、最大浮き0.000004717m、貫通0。抽出頂点は左右各8/113。両モデルの上半身回転差5.162e-8rad以下。静的重心・動的安定性・他の振付は未確認。
- [重心比較](https://github.com/wakazo1985/dance/actions/runs/48760435412) 元three-ws-motion centreOfMass関数を抽出し、2モデルの実骨格に適用、抽出した床接触頂点の凸包と推定重心を比較する検査を追加。静的推定に限り、実物理の質量分布や動的安定性とは区別。結果未確定。本体未変更。

- [重心比較結果](https://github.com/wakazo1985/dance/actions/runs/48760435412) VRM1 121/121、重心横幅0.104872m、支持凸包内の最小余裕0.093128m。VRM0 0/121、重心横幅0.080750m、最小符号付き余裕-0.089842m。VRM0は左右各8頂点の接触範囲による判定であり、靴全体の支持範囲と推定質量の精度を確認せずに実際の転倒と断定しない。判定を緩めず、重心座標・支持凸包の全座標を記録する[診断再実行](https://github.com/wakazo1985/dance/actions/runs/48760716865)を追加。原因未確定。本体未変更。

- [重心座標診断](https://github.com/wakazo1985/dance/actions/runs/48760716865) VRM0は再現性あり121/121不合格。位相0で推定重心Z=0.101118m、支持凸包Z最大0.026814m。位相0.25では重心Z=0.113276m、支持凸包最大Z=0.026878m。前後方向の不整合を確認。ただし抽出頂点による近似支持範囲であり実際の物理的転倒とは区別。左右足首のXZ目標・左右の骨盤移動・膝方向・上半身回転・骨長を維持し、支持凸包と推定重心の前後投影を比較して骨盤前後位置だけを最大5回補正する[再検査](https://github.com/wakazo1985/dance/actions/runs/48761558605)を開始。既存基準は変更しない。結果未確定。本体未変更。

## 公開元の処理全体の再照合（2026-12-11）
工程01の23資料・工程02の8プロジェクトの台帳とROADMAPを再読。今回の重心問題に直接関連する実ソースを再取得し、個別関数だけでなく呼出し順を確認。
| 元資料 | 確認した処理 | 比較上の役割・制約 |
|---|---|---|
| three-ws-motion src/solve.js (3b2a8905a30e7b2255a56b31bca2bddb4844c7ac) | solveBeat→applyRoot/solveTurn/solveSpine→footTargets/placeFeet→balanceOverFeet→腕/手/視線。plantRiseで踵つま先の回転による高さ補正。balanceOverFeetは3回、gain=.75、tolerance=.006m、lift足を除外 | 元の一連の処理を比較に使用。以前はik.jsのCOM計算のみを抽出しており既存の補正アルゴリズム未使用。balanceOverFeetは支持足の中心を目標とするため、意図した横揺れの減少にも注意 |
| three-ws-motion pose.js/skeleton.js/anchors.js/clip.js/compose.js | 実測bind骨格、rootOffset、worldPos、腕の体幹基準、クリップ生成、idle時のweight shift | 基準骨格が固定。VRMへの変換、拍同期、連続接地は個別に確認 |
| Motion Matching controller.cpp | contact_update→床高さ制限→ik_two_bone→つま先補正、inertialize_pose_transition | 足固定・遷移。重心制御と混同しない |
| GenoView genoview.c | UpdateFootLockingState、TwoBoneInverseKinematics、1096行以降の時系列骨盤位置補正 | 左右接地・到達性制約、オフライン時系列処理はリアルタイムと別 |
| norio VRM starter / ecctrl-vrm FootIK | 骨盤の上下補正→左右IK→足裏傾斜、地形レイ | VRMでの処理順、上下補正。前後重心制御とは別 |
| Beat Bricks footlock.py / NVIDIA ik.py | 4接地信号、左右別anchor、blend in/out、解除、2骨IK | ルートを変更しないため単独では重心補正不可 |
| walk-cycle-animation dance_cmu.py | contacts/debounce/lock_feet、踵・ボール支点、Hermite補間、ik2 | 実モーション比較、2D制約 |
| threejs-osc-dance setup_michelle.js | HEAD/ARMS/LEGS別レイヤ | 上半身と足運びの合成。実レンダリング比較は未実施 |
[元重心補正の比較検査](https://github.com/wakazo1985/dance/actions/runs/48762375742) 元three-ws-motionを固定コミットで取得し、npm test全件およびbalanceOverFeet/supportCentre/balanceOffsetの元関数・定数をVRM0/1各121姿勢で実行。既存VRM足位置/靴底IKへの接続だけアダプターで行い、元の重心補正数学は変更しない。実重心の横移動幅と要求移動幅を別々に記録する。全31資料の全リポジトリの全ファイルを読んだという意味ではない。未検証箇所は表に残す。結果未確定。本体未変更。

- 元重心補正そのままの比較 [48762375742](https://github.com/wakazo1985/dance/actions/runs/48762375742)：VRM0は121/121重心範囲外、VRM1は121/121範囲内。ただし要求骨盤横幅8.224cm→実0.406cm、VRM1は10.856cm→実0.589cmで約95%のリズムが消失。前後補正試作 [48761558605](https://github.com/wakazo1985/dance/actions/runs/48761558605) もVRM0は57/121範囲外。両方式を不採用候補と記録。
- [足裏支持位置アダプター検査](https://github.com/wakazo1985/dance/actions/runs/48762897849) 固定8頂点ではなく全足ウェイト頂点から各姿勢の床接触面を抽出。元balanceOverFeetの反復処理・定数を維持し、supportCentreに足首ではなく接触点平均と指定横移動を渡す比較。既存の床浮き・貫通・固定頂点滑り・上半身・骨長の基準を維持し、横移動幅75%以上を追加検査基準として設定（ユーザー指定ではなく比較用）。結果未確定。実際の質量分布と支持力は未計測。本体未変更。

## 方式変更：人間の実収録モーションを基準にする
- [接触位置アダプター](https://github.com/wakazo1985/dance/actions/runs/48762897849) VRM1合格、VRM0でfixture target out of reach。反復する骨盤補正方式を中止し、採用しない。
- 以前の[公式VRMA比較](https://github.com/wakazo1985/dance/actions/runs/48737041210) は2モデル×2実サルサ素材、2170姿勢、4/4実行成功。これを基礎に、公式VRMAnimationLoaderPlugin/createVRMAnimationClip/AnimationMixerのまま実人間の収録データを比較する独立検査（commit 08baab4b648859eb3b284b4c7162388e393c1afc）を追加。[実行ログ](https://github.com/wakazo1985/dance/actions/runs/48763381073)。現行avatar.js、SOMA回転変換、独自待機姿勢、足固定、骨盤補正は使用しない。30fpsの全骨格軌跡・左右足間隔・骨長・動作量、最初6秒の前方/側方15fps動画を取得。元メタデータも取得する。動的ダンスに静止重心の判定を強制しないが、既存の接地・貫通・タイミング品質基準を撤廃するものではない。新しい実測は未確定。参照収録をそのまま連続再生するゲームへの変更ではなく、後続の入力駆動AI生成の評価用基準。ゲーム本体未変更。

- [人間収録基準の実行結果](https://github.com/wakazo1985/dance/actions/runs/48763381073) 4/4実行成功、2170フレーム、ブラウザエラー0、必須11骨の回転量すべて非ゼロ、左右足の総移動量も非ゼロ、最大脚長誤差0.000037054m。8本MP4と全軌跡JSONをartifact 16510604893から取得、各動画0–5秒の1秒間隔48コマを抽出・目視。両脚、両腕、腰の連動が見える。ただしfrontというファイル名の動画は実際には背面向き（カメラ方向の符号誤り）、連続動画そのものの自然さの合格判定はしていない。
- 同じ軌跡と元motion.jsonのcontact→liftイベントをローカルで照合した暫定足首水平変位: VRM0 60_01 左14/26・右13/28が5cm以内、60_02 左15/24・右7/22。VRM1 60_01 左12/26・右13/28、60_02 左14/24・右7/22。全95/200区間、最大0.4488m。元タグは推定であり、足首はピボットで動くため、実接地面の滑りと同義ではない。元実収録も公式リターゲット後の接地精度を自動保証しない。工程03の比較結果として保持。ゲーム本体は変更しない。
## 上下半身レイヤーの実コード比較
- [元threejs-osc-dance index.html](https://github.com/bntre/threejs-osc-dance/blob/b1593adaca51aac0899955e43a048b938db052c7/index.html) のinitMove/subclipLoop/startBaseMove/changeAdditiveMove/updateAdditiveActionTimescale/updateAdditiveActionPhaseと元setup_michelle.js/constants.jsを取得。実Michelle GLBのSambaDance、Three.js r180の実AnimationMixerとChromium描画で検査する[実行ログ](https://github.com/wakazo1985/dance/actions/runs/48764492141)。120/150/174 BPM×上半身/下半身6条件、対象外の関節回転を維持できるか、元レイヤーマスクの重複、速度、重みを測定。元のGUI更新のみダブル、リターゲットは行わず同じ元モデルを使用。結果未確定。VRMでの合成とリアルタイム生成の品質は別。本体未変更。

- [threejs-osc-dance実レイヤー検査](https://github.com/wakazo1985/dance/actions/runs/48764492141) 6/6合格。120/150/174BPM、上半身162・下半身33トラック重複0、対象外最大回転0.000560036rad、速度誤差0、重み1。元モデル65骨。局所回転のみの比較であり腰回転による子骨世界位置の変化は別。元コードの0.5秒fadeと最低重み.01はMISS即停止要求にそのまま適合しない。
- JustMove元landmarksToAvatarOpts（blob 20639b372100c339cf90459af71bce8b6f0ff847）全文抽出しJS実行。左右腕・脚の各2方向8条件、体幹左右2条件、しゃがみ1条件、奥行きのみ1条件を検査。結果JSON: [{"name":"lArm","sign":-1,"active":0.19107307885329258,"inactive":0,"pass":true},{"name":"lArm","sign":1,"active":0.1910730788532925,"inactive":0,"pass":true},{"name":"rArm","sign":-1,"active":0.19107307885329258,"inactive":0,"pass":true},{"name":"rArm","sign":1,"active":0.1910730788532925,"inactive":0,"pass":true},{"name":"lLeg","sign":-1,"active":0.20549540218136186,"inactive":0,"pass":true},{"name":"lLeg","sign":1,"active":0.20549540218136186,"inactive":0,"pass":true},{"name":"rLeg","sign":-1,"active":0.20549540218136192,"inactive":0,"pass":true},{"name":"rLeg","sign":1,"active":0.20549540218136186,"inactive":0,"pass":true},{"name":"torso lean","sign":-1,"angle":0.3671738338182192,"pass":true},{"name":"torso lean","sign":1,"angle":-0.3671738338182192,"pass":true},{"name":"squat","pass":true,"hipOffset":0.020000000000000018},{"name":"depth-only","detected":false,"limitation":"2D only"}]。2D固定比率の評価補助として使い、3D骨格制御や奥行き評価に単独採用しない。ゲーム本体未変更。

- In-the-Browser元Gameクラス（blob 19ff432a9d407295fc0caf42247ea5b4b48046fd）を無変更で抽出実行。実checkKeyPress/metricsIni/moveArrows/getDelay、DOMとArrowのみテストダブル。結果: {"boundaries":20,"total":20,"early":{"hits":0,"remaining":1},"late":{"hits":1,"remaining":0,"score":0},"simultaneousMiss":{"misses":1,"remaining":1},"chord":{"hits":2,"score":10},"timing":[{"bpm":30,"actual":1999,"expected":2000},{"bpm":120,"actual":499,"expected":500},{"bpm":174,"actual":343.82758620689657,"expected":344.82758620689657},{"bpm":300,"actual":199,"expected":200}]}。判定境界20/20、同時押し2/2。負の距離-61で無得点にもかかわらずhit計上・消去、同時MISS時の配列spliceで片方を飛ばす、1拍ごと1ms引くタイマー方式の問題を確認。元コードの判定・時刻方式は直接採用しない。UIの比較資料として残す。本体未変更。

- PULSEGRIDの実ソース1a42d2e082cdf3890b4fca886484973db49df0e2から、midi音名変換、元renderSong、元buildChart、元4楽曲を無変更で実行。元4テンポおよび各曲30/123.45/300 BPMの3変種×3難度の48条件、10922ノーツ。音楽イベント一致、時間順、ID、レーン、ホールド非重複、同時押し上限、得点の全条件合格。[測定JSON](03-pulsegrid-results.json)。音声出力・UI・MIDIファイル取込は対象外。以前のMIDI実曲という記述を元コードのトラッカーパターン方式に訂正。ゲーム本体は未変更。

## PULSEGRID 音声時計と入力同期の追加実行
- [測定JSON](03-pulsegrid-clock-results.json) 元audio.js/songs.js/chart.js/game.jsを固定commit 1a42d2e082cdf3890b4fca886484973db49df0e2から取得し、元のAudioEngine.playTimeline/_pump、Game.start/songTimeAt/songTimeOfEvent/_press/_resolve/pause/resumeを実行。4曲×4テンポ×3難易度=48条件、60696音楽イベント重複・欠落なし、1920入力PERFECT、通常時のスケジュール誤差0、イベント時計・再開誤差は浮動小数丸めのみ。音声時計/性能時計は制御された入力、音声発音と描画はダブル。実音響・ハードウェア出力の遅延は未計測。
- 400msのスケジューラ停止では3イベントが同じ1.352秒に遅れて発火（252/152/52ms遅延）。元の25msタイマー・120ms先読みだけでは重負荷時の音声同期を保証できない。譜面・イベント時刻計算は採用候補、逐次音声スケジューラは単独採用しない。StepFeverの音声時計と事前デコード済み音源方式を比較候補とする。工程03継続、ゲーム本体未変更。

## StepFever音声時計比較
- [元AudioPlayer時計検査](03-stepfever-clock-results.json) 固定commit bfc323222aae35bbc9a35c7ec2ab7ccf3d0a9268のAudioPlayer.tsを型構文のみ除去して実行。Tone.Playerと時計はテストダブル。再生時間5条件×時計ポーリング停止25/400/1200ms、15/15で時計・停止・復帰一致。実際のTone.js再生や音響出力は未検証。元コードは事前読み込みTone.Player方式で、PULSEGRIDの逐次発音とは異なる。
- 実ChromiumのAudioWorkletによる事前読み込み音源のサンプル時刻比較を試みたが、実行環境のローカルHTTPアクセスがERR_BLOCKED_BY_ADMINISTRATORで停止。npmレジストリも名前解決不可。実音声の同期は未測定であり、合格扱いにしない。工程03継続、本体未変更。

- 実音声検証をGitHub Actions Ubuntu 24.04/Chromium/Tone.js 15.1.22へ移行。元AudioPlayer.tsを無変更でバンドル、12秒440HzのWAVを事前読み込み。AudioWorkletで音声処理ブロックを記録し、400/1200msのメインスレッド停止中の無音・欠落・音声時計差と一時停止復帰を検査。音声連続性はブラウザ内のデジタル出力を対象とし実スピーカーは対象外。[実行ログ](https://github.com/wakazo1985/dance/actions/runs/48769921162)。結果未確定、ゲーム本体未変更。

- [初回実音声検査](https://github.com/wakazo1985/dance/actions/runs/48769921162) 失敗。Tone.rawContextをネイティブAudioWorkletNodeのコンストラクタへ渡す検査側の型不一致で、測定開始前に停止。Tone公式Context.addAudioWorkletModule/createAudioWorkletNodeおよびTone.connectを使用するよう検査コードのみ修正。元AudioPlayer.ts・音声サンプル・合格基準は維持。[再検査](https://github.com/wakazo1985/dance/actions/runs/48770271242)。未確定、ゲーム本体未変更。

- [実音声再検査合格](https://github.com/wakazo1985/dance/actions/runs/48770271242/job/149932303630)。元StepFever AudioPlayer/Tone.js/Chromium、44100Hzの実WebAudio出力をAudioWorkletで計測。400ms停止：音声時計400.544ms進行、124ブロック無音0/欠落0、時計差1.11e-13ms。1200ms停止：1198.730ms進行、399ブロック無音0/欠落0、時計差2.22e-13ms。一時停止誤差0ms、300ms再開後298.957ms進行、pageErrors 0。合格条件全件達成。PULSEGRIDの逐次発音の遅延に対し、事前デコード済み音源と音声時計を比較候補とする。実スピーカー出力、長時間の実楽曲、実ゲーム入力と表示の同期は未測定。工程03の公開コード比較であり本体未変更。

## 工程03再開：実VRMの連続接地比較
- 工程03の完了判定は撤回済み（[暫定集計](03-comparison-handoff.md)）。[連続接地検査](https://github.com/wakazo1985/dance/actions/runs/48771620817) を追加。公式VRMAのCMU60_01/60_02×VRM0/1の全連続フレームを取得、公式正規化骨格の実寸法を元Beat Bricks foot_lock/NVIDIA IKへ渡す。元処理のmax_drift=.25のみ既検査候補として設定。上半身・腰の軌跡は保持。補正前後で左右足首とスキンウェイトで抽出した足メッシュ頂点を比較し、5cm以内・床貫通1cm以内を検査。接地イベントは元の推定タグ、最下点の頂点固定はピボットを含む近似なので別記録。元foot_lockはXZの足首固定のみであり、床高さの改善を保証しない。結果未確定。失敗した反復骨盤補正方式は使用しない。ゲーム本体未変更。

## ダンスゲーム以外の追加WEB調査
- [連続接地失敗](https://github.com/wakazo1985/dance/actions/runs/48771620817)：4条件不合格、補正後最大足首44.59cm、足メッシュ同一頂点74.41cm、床貫通17.76cm。足首固定単独は不足。頂点移動は支点変更も含む。
- [追加WEB調査と実コード照合](03-cross-domain-contact-research.md)：新規7リポジトリ、6件の関連実コード取得・確認（残り1件はツリー・概要）。ブラウザCG制作、映像制作、足圧研究、汎用アニメーション、ロボット動作変換の接地・全身IK方式。AnimStudio/video2mocapの元テストを独立実行する[検査ログ](https://github.com/wakazo1985/dance/actions/runs/48772770958)。結果未確定、元ゲーム未変更、工程03未完了。

- [異分野元テスト](https://github.com/wakazo1985/dance/actions/runs/48772770958) AnimStudio 6/6、video2mocap 17/17合格。元コード無変更。実VRMへの転送は別検査。
- [先行つま先固定比較](https://github.com/wakazo1985/dance/actions/runs/48772344649) 元IKテスト成功、実VRM4条件は全不合格。最大足首変位44.37cm、同一メッシュ頂点72.62cm、床貫通19.94cm。旧方式の再試行を停止。
- AnimStudioの元findContacts/plantFeet/solveTwoBoneをVRMAの正規化骨格に接続する独立比較[実行ログ](https://github.com/wakazo1985/dance/actions/runs/48773025372)。VRMの骨名を明示する接続のみ追加。旧基準・4条件維持、結果未確定。ゲーム本体未変更。工程03未完了。

- [AnimStudio連続実VRM比較](https://github.com/wakazo1985/dance/actions/runs/48773025372) 4条件全不合格。実測値と到達不能の原因を[原因分析](03-contact-root-cause.md)、独立したSciPy軌跡比較を[軌跡比較](03-trajectory-correction-comparison.md)に記録済み。最大20cmの骨盤補正が必要になる問題を残す。
- 今回はNVIDIA Kimodo固定commit e1c219c99b4b94ba48be1fb6a1cbc64ecee4c954の元MotionCorrection C++/Pythonバインディングをコンパイルし、実VRM正規化全骨格で元correct_motionを実行する比較を追加。元4接地チャンネルの契約を使用するが、同一の足接地推定タグを踵・つま先に複製するため物理接地の正解ではない。元の床基準・4クリップ条件・数値合格基準を維持。入力アダプタのみ追加。[実行ログ](https://github.com/wakazo1985/dance/actions/runs/48774661620)。結果未確定、連続クリップ一括処理のためリアルタイム性未証明。工程03未完了、本体未変更。

- [Kimodo元C++比較結果](https://github.com/wakazo1985/dance/actions/runs/48774661620)：コンパイル、元correct_motion、実VRM54骨格×4クリップ2170フレームの再適用は実行成功（10.999〜13.892ms/クリップ、骨オフセット誤差0）。品質は4条件全不合格。最大足首変位44.95cm、同一足頂点60.77cm、床貫通14.39cm。骨盤位置の変化は最大2.98e-8mで実質0。[元CorrectHipsY](https://github.com/nv-tlabs/kimodo/blob/e1c219c99b4b94ba48be1fb6a1cbc64ecee4c954/MotionCorrection/src/cpp/AnimProcessing/Utility.cpp#L221-L263) はfullBodyMaskで指定した目標Yへ補間する設計であり、今回の全ゼロ制約では骨盤の到達不能を自動修正しない。前回の到達可能域の目標Yを入力しない検査設計上の誤り。推定接地タグの踵/つま先複製および同一頂点の固定測定もピボットを区別できない。既存の不合格は保持。別ライブラリの追加・同じ入力での再実行は停止。次の比較前に実接地点と目標骨盤制約を元コードの契約に対応させる。工程03未完了、ゲーム本体未変更。
