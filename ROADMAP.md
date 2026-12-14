# STEP//DRIVE 再構築ロードマップ

策定: 2026-12-11 / 基準版 v0.8 / 計画書（実装完了報告ではない）

## 目的・変更範囲
1人用4レーンDDR型、GitHub Pages、VRoid/VRMの全身リアルタイムダンス。待機時から両足でリズムを取り、成功した入力で振付を選択・生成し、MISSでは成功振付を中断してリズム待機へ戻る。録画の垂れ流しは禁止。既存の3曲、5難易度、方向キー/D F J K、ゲームパッド、タッチ、得点、コンボ、精度、判定補正、音量、停止・再開、VRM差替えは維持。変更前の基準コミットとテスト結果を記録し、失敗実装の流用はしない。

## 実施順序：資料の活用を最初の必須工程とする

「参考資料と活用方法」の全23件は、工程R0で調査・比較・採否決定を行い、以降の各工程で実際に活用する。資料の列挙やREADME閲覧のみを完了としない。現時点では全23件の活用実績は未確認。

### R0. 全資料の再調査・活用設計（本実装より前に実行）
- 既出23件を全件点検し、公開ソースの実ファイル、公式仕様、デモ、ライセンス、対応環境、参照コミットを確認する。さらに異なる検索語・サイト・言語・ゲームエンジン・研究資料を用いて不足技術を追加調査する。
- 各資料について、対象ファイル・関数・アルゴリズム、適用先、直接移植/設計参考/比較検証の区別、必要な変更、互換性、採用または不採用の理由を記録する。
- 現行v0.8の失敗（片足偏重、初期姿勢、全身動作、入力/MISS連動）を参照実装と比較し、再現テストと修正方針を決める。
- 必須成果物: 全23件の調査・活用台帳、コード対応表、機能比較表、ライセンス台帳、試作結果、変更・維持箇所一覧。資料が閲覧不能、許諾不明、互換性不足の場合は未解決として記録し、代替資料を調査する。
- 合格条件: 全23件に調査結果と活用先または根拠ある代替策が記録され、必須機能の技術的根拠が揃うこと。未調査の必須項目があるまま本実装に進まない。

## 各工程の調査・活用・検証ゲート

| 実施順 | 調査・活用工程 | 既出資料の具体的な使い方 | 次工程への条件 |
|---|---|---|---|
| 最初 | R0 全資料調査 | 下記23件の実コード・仕様・データを取得し比較、追加調査、採用方式決定 | 全件台帳・対応表・試作 |
| 0 | R1 障害再現 | 既存ゲームと参照モーションの比較、GitHub Pages/VRoid公式 | 原因・再現手順・変更範囲を確定 |
| 1 | R2 DDRエンジン | StepMania、StepFever、In-the-Browser、4koneko、PULSEGRIDの入力・判定・譜面を比較して実装 | 全15譜面と維持機能の回帰検査 |
| 2 | R3 骨格・ダンス・接地 | Beat Bricks Live、SOMA、three-vrm、VRMA、Motion Matching、Foot Locking、CMU、open-vrmaの参照姿勢・両脚動作・支持足を照合して実装 | 左右骨格対応、複数モデルの接地・全身動作検証 |
| 3 | R4 リアルタイム生成 | MotionBricks、Beat Bricks Live、threejs-osc-dance、Motion Matchingを実コード単位で比較し、生成・遷移を試作して採用 | 推論・割込・同期・性能の実測 |
| 4 | R5 入力連動 | Dance Duel、Dance Game Godot、Yakuza Dancing Game、StepMania、Beat Bricks Liveのイベントと状態遷移を調べ、成功/MISS/同時押しを実装 | 入力と全身動作の一致 |
| 5 | R6 品質検証 | Groovy、JustMove、Clone Dance、CMU、open-vrma、公式テストを参照し、測定と目視比較 | 全36動作条件、全15譜面、品質基準の合格 |
| 6 | R7 配布検証 | GitHub Pages/Actions、VRoid公式、依存ライブラリ公式を確認して公開・再検証 | 公開環境で必須検査合格 |

各工程の実施順序は「追加調査→実コード比較→最小試作→採用判断→実装→元データ比較→数値検証・目視→修正→再検証」。不合格時は原因に対応する追加調査に戻り、同一の失敗方法を反復しない。各資料が実際にどの変更・検証に使われたかをコミット、ファイル、テストログに紐付け、最終提出時に全件照合する。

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


## 2026-12-14 ユーザー指示：機能別並行制作
工程03全体の完了を他の機能の着手条件にする制限を撤廃する。正式な運用は [機能別並行制作・着手割当](research/coordination/reports/01/20261214-parallel-production-authorization.md) を参照。全体の既存目標・機能・品質条件・不合格記録は維持する。独立した機能は調査、設計、制作、検証を並行して行い、未確定の入力に依存する作業だけを保留する。機能ごとの承認済み設計、ファイル所有、独立検証、統合時の回帰検査は維持。全必須条件合格前の完成宣言と正式公開は不可。過去の一律の工程03完了待ち・後続先行禁止の文言に本指示が優先する。
