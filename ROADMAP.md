# STEP//DRIVE 旧試作の技術要件・参照資料

旧試作の資料・品質条件・履歴の参照専用。現行指示は [mainの制作16工程](https://github.com/wakazo1985/dance/blob/main/research/coordination/production-roadmap-16.md) と [mainの共通規則](https://github.com/wakazo1985/dance/blob/main/AGENTS.md) のみ。旧実行順・担当割当は廃止。元記録は [固定履歴](https://github.com/wakazo1985/dance/blob/88c143ba4632cde6a39a4e5d5f262398f943f3ec/ROADMAP.md) に保存。

策定: 2026-12-11 / 基準版 v0.8 / 計画書（実装完了報告ではない）

## 目的・変更範囲
1人用4レーンDDR型、GitHub Pages、VRoid/VRMの全身リアルタイムダンス。待機時から両足でリズムを取り、成功した入力で振付を選択・生成し、MISSでは成功振付を中断してリズム待機へ戻る。録画の垂れ流しは禁止。既存の3曲、5難易度、方向キー/D F J K、ゲームパッド、タッチ、得点、コンボ、精度、判定補正、音量、停止・再開、VRM差替えは維持。変更前の基準コミットとテスト結果を記録し、失敗実装の流用はしない。

## 参考資料と活用方法
| 出典 | 具体的用途 | 段階 |
|---|---|---|
| [StepMania Player.cpp](https://github.com/stepmania/stepmania/blob/5_1-new/src/Player.cpp) | 譜面・判定・同時押し・ホールド設計 | 1 |
| [StepMania DancingCharacters.cpp](https://github.com/stepmania/stepmania/blob/5_1-new/src/DancingCharacters.cpp) | rest/warmup/dance状態、BPM同期。自動ダンス部分は要求に合わせて置換 | 1,4 |
| [StepFever](https://github.com/religa/stepfever) | ブラウザDDR、SM/SSC譜面・入力設計 | 1 |
| [In-the-Browser](https://github.com/JonJWong/In-the-Browser) | 4レーン描画・操作・画面比較 | 1 |
| [4koneko](https://github.com/koneko/4koneko) | 4キーUI、譜面表示比較 | 1 |
| [PULSEGRID](https://github.com/ctbot000/rhythm-game) | 楽曲から譜面を組み立てる方式、Web Audio基準時刻 | 1 |
| [Dance Game Godot](https://github.com/emirthab/dance-game-godot/blob/main/scripts/game.gd) | ミスによる状態変化。3回待つ既存仕様は採用しない | 4 |
| [Yakuza Dancing Game](https://github.com/DominikEndrych/Yakuza-Dancing-Game) | ダンス床・入力フィードバック・演出の比較 | 4 |
| [Dance Duel](https://github.com/wmasday/dance-duel) | 3Dリズムゲームの判定とアニメーション構造を調査。対戦機能は移植しない | 4 |
| [threejs-osc-dance](https://github.com/bntre/threejs-osc-dance) | BPM駆動、モーション切替・合成の比較 | 3,4 |
| [Beat Bricks Live](https://github.com/Hrhcoolshegs/beatbricks-live) | app.jsのDancer/transition、motionbricks.js、worker.js、12種の振付、idle、テストを参照。MISS後も踊り続ける処理は置換 | 2,3,4 |
| [NVIDIA MotionBricks](https://github.com/NVlabs/motionbricks) | SOMA全身の補間生成、WebGPU/WASM推論、接地情報 | 3 |
| [Motion Matching](https://github.com/orangeduck/Motion-Matching/blob/main/controller.cpp) | 左右独立の接地ロック、姿勢・遷移の評価、慣性化 | 2,3 |
| [Inverse Kinematics and Foot Locking](https://www.theorangeduck.com/page/inverse-kinematics-foot-locking) | 骨盤調整と両脚IKの検証 | 2 |
| [pixiv three-vrm](https://github.com/pixiv/three-vrm) | VRM 0.x/1.0描画、正規化骨格・表情・揺れ物 | 2 |
| [pixiv VRMA loader](https://github.com/pixiv/three-vrm/blob/dev/packages/three-vrm-animation/examples/loader-plugin.html) | 検証用モーションの適用・比較 | 2 |
| [VRoid公式利用条件](https://vroid.pixiv.help/hc/ja/articles/4402394424089) | 標準モデルの利用条件と再配布確認 | 0 |
| [CMU mocap](https://mocap.cs.cmu.edu/) | 実際の全身ダンス・支持足・重心の比較データ | 2,5 |
| [open-vrma](https://huggingface.co/datasets/Sanami/open-vrma) | BPM、ジャンル、接地・動作タグ付き素材の選定。ライセンスを各クリップで確認 | 2,5 |
| [Groovy](https://github.com/JoeyWangTW/groovy) | 参照動作との骨格比較・評価指標の候補 | 5 |
| [JustMove](https://github.com/yingwang/justmove) | 姿勢推定・全身の動作評価の参考 | 5 |
| [Clone Dance](https://github.com/algomlop/Clone-Dance) | 動作データ抽出と照合方法の参考 | 5 |
| [GitHub Pages公式](https://docs.github.com/en/get-started/start-your-journey/deploying-your-website-automatically) | CI、素材検証、公開後HTTP検証 | 0,6 |

全資料に担当用途を割り当てる。ライセンス・実装互換性・性能を確認し、コード直接移植、アルゴリズム参考、検証比較を区別する。公開されているだけで再配布可能とは判断しない。Unity/Godot/C++エンジンを丸ごと混在させない。Webカメラ操作や対戦は追加しない。

## 工程と合格条件（数値は設計目標であり未測定）
### 0. 基準固定・障害再現
- v0.8、直近Actionsログ、画面、動画、両脚の骨格座標、素材ハッシュ、参照元コミットと利用条件を記録。
- 失敗した原因を特定する。片足偏重、接地、重心、上半身、MISS、同期、公開の問題を個別に再現。
- 合格: 再現ケースと変更対象・非対象・参照元の台帳が揃う。
### 1. DDRゲームエンジン
- 音声時計を単一基準にする。4方向、5難易度、同時押し、ホールドの対応を整理し、難易度別の実譜面と入力シミュレーションを用意。
- 3曲×5難易度=15譜面の全ノーツを検査。全成功・全MISS・混合・同時押し・再開をテスト。
- 合格: 期待スコア・判定・コンボが全件一致、二重判定0、譜面時刻の逆転0、非対象機能の回帰0。ホールド追加は新規仕様として確認・検証。
### 2. VRMリターゲティング・両脚
- SOMA参照姿勢とVRMの正規化骨格を比較して左右の対応、前方向、骨長差、骨盤の高さを補正。左右の足、膝、股関節、つま先を別々に制御。
- 左支持/右支持/両足支持/空中（ジャンプの場合だけ）を明示。接地中の足を固定し、骨盤・重心を支持基底へ移す。頭・胸・肩・肘・手首も連動。参照データとターゲットの比較画像・動画を保存。
- 合格目標: 両足の動作範囲が参照データに対応、接地足の滑り5cm以下、床貫通1cm以下、左右取り違え0、NaN 0、非ジャンプ中の意図しない両足浮き0。モデル2種類以上（VRM 0.x/1.0）で検査。数値だけでなく全身映像を目視する。
### 3. リアルタイムモーションエンジン
- Beat Bricks Liveの入力→全身目標ポーズ→MotionBricksの生成→時系列合成をベースにする。公式モデルのライセンスと取得方法を確認し、Web Workerで推論。モデル約380MBの初回ロード・キャッシュ、WebGPU/WASMの可否を実測。
- ダンス12種、準備姿勢、両足ステップ、左右差、ジャンプ、自然な遷移、BPMに合わせた動作。AI推論が使えない場合は明示した軽量補間方式を別モードとし、AI動作と偽らない。
- 合格目標: 成功入力から視覚的反応開始100ms以内（生成準備と初動を分ける）、動作の着拍誤差50ms以内を目標に測定。60fps目標/30fps以上を基準機で確認。推論速度・最大遅延・失敗率を記録。目標未達は公開候補から除く。
### 4. 入力と振付の状態機械
- READY/GROOVE（開始前も左右に重心移動・膝・肩・腕のリズム）、COUNTDOWN、HIT、COMBO、MISS、RECOVER、PAUSE、RESULT。
- 正解方向・判定・連続入力から全身振付を選択。MISSはキューを無効化、成功振付を中断、バランスを崩さず待機へ遷移。次の成功で再開。同時押しは1つの複合モーションとして両足を使う。空入力で成功振付が続かない。
- 合格: 無入力・全MISSでは成功ダンス0、成功/失敗交互で状態一致100%、一時停止中の姿勢・時計が静止、同時押しに片足のみの動きがない。入力映像とゲームログで比較。
### 5. モーション品質と全機能の検証
- 全12種×3 BPM=36動作ケース、左右ステップ、連打、MISS、復帰を録画。参照とVRMで骨格軌跡・支持足・重心・腕と体幹の連動を比較。自然さ、貫通、左右差、過伸展、動きの繰り返しを目視。
- 15譜面を成功/失敗/混合の自動テスト、手動プレイも行う。FPS、入力遅延、着拍誤差、メモリ、ロード時間、ブラウザエラーを計測。Chrome/Firefox/Edgeを対象（利用できない場合は明記）。
- 合格: 未実施・未達の必須項目0、変更対象外の回帰0。欠陥があれば原因→修正→同じテストの再実行→再比較。
### 6. 公開
- PRまたは検証用ブランチで作業し、全チェック合格後にmain反映。固定バージョンの依存関係、素材取得/形式/ハッシュ、ライセンスを検証。
- GitHub Pagesの公開成功だけでなく公開URLでHTTP 200・実際のVRM表示・成功/MISS・全難易度の動作確認。検証ログ・動画・スクリーンショット・計測表・変更一覧を添付。
- 合格: 公開URL上の版番号と対象コミットが一致、必須テスト全件合格。完成扱いはこれらの確認後のみ。

## 状態・優先順位
R0（全資料調査）→0→1と2→3→4→5→6。各工程でR1〜R7の調査・活用ゲートを適用。両脚・重心の問題を最優先に扱う。AI生成機能はv0.8に未移植。v0.8のブラウザ簡易検査と公開成功は確認済みだが、全12種の品質・両足の接地・全15譜面・同期精度は未検証。ロードマップ作成は実装の達成を意味しない。
