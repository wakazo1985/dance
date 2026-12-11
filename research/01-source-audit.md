# 工程01：既出全23資料の実コード取得・再調査

実施日: 2026-12-11。対象: ROADMAP.mdの全23件。目的: 実装前に参照ファイルと使い方を根拠付きで記録する。変更対象は本調査報告書のみ。ゲーム本体・楽曲・難易度・操作・採点・モデル・公開設定は変更しない。

## 実施結果
- 既出23件すべてにアクセスを試行し、資料ごとの確認結果を記録。
- 18件はGitHubの実ソースファイル全文を取得。追加で14番の記事に対応するMITのgenoview.cを取得したため、主要実コードは合計19ファイル。本文取得できた資料は22/23（CMU本体のみ検索索引と二次資料の確認に留まる）。
- 取得した主要ソースにはblob SHAと行数（改行分割した行数）、対象関数と行番号を記録。リポジトリのファイル一覧と既定ブランチも確認。固定コミットでの全依存関係の再取得、動作試験、全素材の利用許諾、直接移植可否の最終判断は別工程。
- ライセンス未確認のコードはコピー・再配布しない。設計上の比較資料とし、利用するなら権利者の許諾または別の許諾済み実装を確認する。MIT等の表示も移植前にライセンス原文・通知を確認する。

## 23資料の個別台帳
| No. | 資料・実ファイル | 取得証拠 | 調査した関数・項目 | 活用先・ライセンス・制約 |
|---|---|---|---|---|
| 01 | [StepMania Player.cpp](https://github.com/stepmania/stepmania/blob/5_1-new/src/Player.cpp) | blob `3bfecf3de568530ead5662f4e872bc555e157157` / 3,568行 | JudgedRows::JudgeRow (74), GetWindowSeconds (245), UpdateHoldNotes (1200) | 判定済み行の重複防止・ホールド・同時判定の設計。ファイル内許諾文を追加確認、直接移植は保留 |
| 02 | [StepMania DancingCharacters.cpp](https://github.com/stepmania/stepmania/blob/5_1-new/src/DancingCharacters.cpp) | blob `69b6e7b2cea703a48cbb42b4077c02ede5433b41` / 442行 | LoadNextSong (178), Update (200), rest/warmup/dance (195/232/242) | 準備状態と曲のBPMに対応する再生。常時ダンスは不採用。末尾に許諾文あり、移植時全文確認 |
| 03 | [StepFever](https://github.com/religa/stepfever/blob/main/packages/core/src/judgment/engine.ts) | blob `99c2830eb34a2bf10b7f3613c155074f9e408846` / 78行 | judgeHit (27), checkMiss (45), isInHitWindow (56) | 入力とMISSの共通オフセット、判定境界の検査。MIT（リポジトリ表示） |
| 04 | [In-the-Browser](https://github.com/JonJWong/In-the-Browser/blob/main/src/game/game.js) | blob `19ff432a9d407295fc0caf42247ea5b4b48046fd` / 467行 | Game (8), fps設定 (20), MISS表示 (201/312) | レーンUIの比較。描画FPSと音声時計を分離する検証。許諾未確認、コードコピー不可 |
| 05 | [4koneko](https://github.com/koneko/4koneko/blob/master/rwk/renderer.js) | blob `54300c8ffd945cf52305f81c6a2fe2c90132e53c` / 95行 | Renderer (1) | 4キー画面描画の比較、rwk/long.jsも次段階で確認。許諾未確認、コードコピー不可 |
| 06 | [PULSEGRID](https://github.com/ctbot000/rhythm-game/blob/main/js/chart.js) | blob `5ddfed1b151a66566f9d7812c6bab2da33ce7e90` / 385行 | buildChart (135), judgeFor (339), comboMultiplier (348) | 音源由来の譜面、判定幅・コンボ計算を比較。MIT（リポジトリ表示） |
| 07 | [Dance Game Godot](https://github.com/emirthab/dance-game-godot/blob/main/scripts/game.gd) | blob `085a437589acc82d1702a8ba012de247df315a35` / 170行 | loadchar (31), _process (45), _input (69), _on_area_body_entered (148) | 失敗時のモーション切替を参考。3ミス待ちではなく1MISSで中断。MIT（リポジトリ表示）、素材は別確認 |
| 08 | [Yakuza Dancing Game](https://github.com/DominikEndrych/Yakuza-Dancing-Game/blob/main/Yakuza%20Dancing%20Game/Assets/Scripts/DancerController.cs) | blob `fb56864a2412ec8f9a69b84d16b2682e7973b43f` / 45行 | ChangeAnimation (24), Animator (12/16) | 振付の状態切替。ランダムだけの選択は不採用、入力で決める。許諾未確認、コードコピー不可 |
| 09 | [Dance Duel](https://github.com/wmasday/dance-duel/blob/main/main.js) | blob `689db5507301de6a9e8f01c39aae6de6cb2e88c6` / 750行 | updateNotes (319), handleInput (336), switchAnimationWithDuration (460), switchAnimation (477) | 入力判定と期限付きアニメーション切替、対戦部分は不要。許諾未確認、コードコピー不可 |
| 10 | [threejs-osc-dance](https://github.com/bntre/threejs-osc-dance/blob/main/index.html) | blob `246ee3b81f53efe15d78610793ac9c2d8dfcadb0` / 760行 | calculateTimescale (445), startBaseMove (450), changeAdditiveMove (479), subclipLoop (638) | 拍単位速度制御、上半身加算動作、ループ境界補間。MIT（リポジトリ表示）、モーション素材別確認 |
| 11 | [Beat Bricks Live](https://github.com/Hrhcoolshegs/beatbricks-live/blob/main/web/app.js) | blob `ac4e2fefa187d9da6cb92dfdc525944065416af6` / 470行 | Dancer (113), transition (150), requestMove (164), tap (268) | 入力→目標姿勢→遷移生成。MISSで既存の自動継続を止める。engine/beatbricks/footlock.py も候補。Apache-2.0、NOTICEを取得。既存振付は手続き的制作で実写収録ではない |
| 12 | [NVIDIA MotionBricks](https://github.com/NVlabs/motionbricks/blob/main/motionbricks/model/soma/engine.py) | blob `fbf502ba8d33d853044060d01b67f7d7f245775a` / 222行 | create_input (49), _encode_guide_poses (129), _decode_generated_poses (175), _post_process_generated_poses (198) | 全身のガイド姿勢から時系列生成、公式SOMA契約とJS移植を比較。コードApache-2.0、ONNX別契約、評価用サンプルデータ再配布禁止 |
| 13 | [Motion Matching](https://github.com/orangeduck/Motion-Matching/blob/main/controller.cpp) | blob `16a3a2e3acfe3ddae676bfd09cb7c8778668f0e3` / 2,487行 | inertialize_pose_transition (340), contact_lock (775–861), ik_two_bone (902) | 左右の接地状態・慣性化・両脚IKを適用候補とする。MIT（リポジトリ表示） |
| 14 | [Inverse Kinematics and Foot Locking](https://www.theorangeduck.com/page/inverse-kinematics-foot-locking) | 記事本文取得 + [genoview.c](https://github.com/orangeduck/GenoView-InverseKinematics/blob/main/genoview.c) blob 439410895dd735e7cca515e0f29a1fe9ecfcbbba | TwoBoneInverseKinematics (733), UpdateFootLockingState (1017), 左右個別状態 (1578–1580,1677,1715) | 左右接地を独立管理、踵・つま先・接地切替を補正する。MIT（公開リポジトリ表示） |
| 15 | [three-vrm](https://github.com/pixiv/three-vrm/blob/dev/packages/three-vrm-core/src/humanoid/VRMHumanoid.ts) | blob `8d6e4c1ac64442dee26f77494050c6487e84d3f1` / 300行 | normalizedHumanBones (74), getNormalizedBoneNode (285), updateの正規化→raw同期 | VRMの骨格API、直接raw骨を誤操作しない設計。MIT（リポジトリ表示） |
| 16 | [VRMA公式loader](https://github.com/pixiv/three-vrm/blob/dev/packages/three-vrm-animation/examples/loader-plugin.html) | blob `e0e3548a98b8b1c5958727adac6584ec8d95ab2e` / 148行 | createVRMAnimationClip (111), AnimationMixer (114), animate (127) | VRMAを正規化VRMへ適用する比較用実装。MIT（リポジトリ表示） |
| 17 | [VRoid公式利用条件](https://vroid.pixiv.help/hc/ja/articles/4402394424089) | 公式本文取得、2024-12-26更新 | サンプルVRMの用途、CC0禁止等 | アバター利用可。現行の第三者ミラーが公式モデルと一致するかは未確認 |
| 18 | [CMU mocap](https://mocap.cs.cmu.edu/) | 公式検索索引は取得、[subjects.php](https://mocap.cs.cmu.edu/subjects.php)の検索結果で60番サルサ15収録を確認。本文とFAQは直接取得失敗 | [open-vrmaの利用条件](https://huggingface.co/datasets/Sanami/open-vrma)と照合 | CMU原本データの取得と独自利用条件の一次資料照合は未完。現時点は比較候補、直接配布判断保留 |
| 19 | [open-vrma](https://huggingface.co/datasets/Sanami/open-vrma) | データカード取得、2,749本（CMU2,503、CC0素材246） | .motion.json の events/ranges、footLock、tempo、poses、root、loop | 自動タグは誤りあり、実測接地・目視が必要。VRMA個別バイナリ・ハッシュ・ライセンスの検証は未実施 |
| 20 | [Groovy](https://github.com/JoeyWangTW/groovy/blob/main/src/scoring/comparison.ts) | blob `9bf92eb80acf3c4ea57d84689c1664c8e6e5aed1` / 311行 | computeSpatialSimilarity (66), computeTorsoFrame (114), compareMoveVelocity (171), comparePoses (230) | 骨長差に強い姿勢比較、左右別の動作量・速度の評価。MIT（リポジトリ表示） |
| 21 | [JustMove](https://github.com/yingwang/justmove/blob/main/game.js) | blob `20639b372100c339cf90459af71bce8b6f0ff847` / 3,032行 | landmarksToAvatarOpts (941), calcArm (981), calcLeg (1014), generateStructuredBeatMap (1122), detectBPM (1390) | 左右の腕・脚を独立評価、音楽の拍・譜面比較。MIT（リポジトリ表示） |
| 22 | [Clone Dance](https://github.com/algomlop/Clone-Dance/blob/main/pose_extractor.py) | blob `dee85a0c3d1b32631477d80da0a96ae003ad1163` / 342行 | extract_from_video (89), _process_frame (177), _calculate_angles (233) | 録画から座標・関節角を抽出し参照動作と比較。許諾未確認、コードコピー不可 |
| 23 | [GitHub Pages公式](https://docs.github.com/en/get-started/start-your-journey/deploying-your-website-automatically) | 公式本文・YAML取得 | checkout@v6、configure-pages@v5、upload-pages-artifact@v4、deploy-pages@v4 | 現行の公開ワークフローとの比較。今工程ではワークフロー変更なし |

## 追加取得した許諾原文・一次資料
- [Beat Bricks Live NOTICE](https://github.com/Hrhcoolshegs/beatbricks-live/blob/main/NOTICE) blob `912d896a012aaedddd22cd9b7ac94e4407622160`。振付は著者の手続き的制作でNVIDIA評価用収録データを含まない。SOMA変換骨格、JSポートの出典を確認。
- [MotionBricks LICENSE](https://github.com/NVlabs/motionbricks/blob/main/LICENSE) blob `f6083b8e8a68bc9274a066ef2989f28225b6c5fc`。コードApache-2.0、文書等CC-BY-4.0との区別あり。
- [ONNX LICENSE](https://github.com/NVlabs/motionbricks/blob/main/motionbricks/assets/onnx/LICENSE.md) blob `6b4344cc391a184564be0e9be387bc40de091c5f`。 [NVIDIA Open Model Agreement](https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-agreement/) 2026-04-02版を確認。利用・再配布時は契約条件と通知を遵守。
- [NVIDIA Sample Data Evaluation License](https://github.com/NVlabs/motionbricks/blob/main/assets/motions/LICENSE.txt) blob `39469f1948d715f483c2ccbc5a1cc7d8d22c8b8d`。評価目的に限定、サンプルおよび派生データをゲームに再配布しない。
- StepManiaのリポジトリAPIのSPDXはnull。DancingCharacters.cpp末尾428行付近に許諾文あり。対象ファイルごとの全文確認を要する。

## 技術上の重要な発見
1. Motion MatchingとFoot Lockingの両方に接地中の座標を保存する実装がある。GenoViewは明示的にleftLockState/rightLockStateを独立管理する。v0.8の回転転送のみでは、この処理が欠けている。
2. Beat Bricks Liveは77関節のデータ、時系列生成、AI遷移を備えるが、元ゲームのMISSは早期returnで既存モーションを明示停止しない。入力成功後もチェーンが続く設計のため、そのまま採用するとユーザー要求に反する。
3. StepManiaにはrest/warmup/danceがある。開始時の準備動作設計に使えるが、通常の3Dダンス再生は入力に連動しないため変更が必要。
4. open-vrmaは足接地やテンポのタグを持つが、推定結果には誤りがある。自動タグだけを根拠に合格判定しない。
5. Groovyの体幹基準の角度・速度比較、JustMoveの左右別腕脚計算、Clone Danceの関節角抽出を組み合わせて、片足しか動かない問題を数値で発見する検査を設計できる。実際の合格基準の確定と試作は次工程。

## 変更前のユーザーリポジトリ基準blob
- index.html: 9c0c5d6de1b8126b52717c70cac5c448ef231446
- avatar.js: 7949e7015e05effa81d2389e40258622e0737e64
- ROADMAP.md: 3a15adab59c2243003561119a9618648ceb85986
- .github/workflows/pages.yml: 446f720ef4afea74c559dcf183fa10becdce9a7e
- tests/browser.mjs: 34acc615d8800796811956abf34616bc7113c726

## 工程01の判定
調査対象の点検23/23、主要ソース全文取得18/18、追加実コード1件。CMU原本本文・FAQの直接取得は失敗、個別モーションのバイナリと全ライセンス原文・デモ動作の検証は未完了。工程01は一部未達として記録し、代替経路・許諾を工程02で追加調査する。本実装には進まない。調査資料を読んだだけで活用・実装完了とはしない。

## 工程01再調査（2026-12-11、追加検証）

### 原資料取得・モーションバイナリ検査
[調査専用Actions実行ログ](https://github.com/wakazo1985/dance/actions/runs/48732726755) / [証拠JSONのZIP](https://github.com/wakazo1985/dance/actions/runs/48732726755/artifacts/16495072121)。調査専用ワークフロー `.github/workflows/research-01.yml` を追加し実行成功、出力JSONをダウンロードして内容を確認した。通常のWeb取得失敗後、公式HTTP経路とHugging Faceのダウンロード経路に切り替えた。CMU HTTPSは証明書検証失敗のため利用せず、公式HTTPで取得（通信の真正性にHTTPS相当の保証はない）。

| 取得対象 | HTTP | バイト数 | SHA256 |
|---|---|---:|---|
| [CMU公式トップ](http://mocap.cs.cmu.edu/) | 200 | 8445 | 4ac0024566573a10c87b668c826c2c44014b032ae57cbc5fbef2794b80c21cbc |
| [CMU公式FAQ](http://mocap.cs.cmu.edu/faqs.php) | 200 | 8654 | 518f04f07d7b0e0e8b605089f1033320d3ad5aa092f9d164f2c76c484a3f4f4e |
| [CMU情報](http://mocap.cs.cmu.edu/info.php) | 200 | 13105 | 61a09feeb4424de2273189806f19c8fc54f22fcf8cb94071740633da42d9bada |
| [CMU subject 60](http://mocap.cs.cmu.edu/search.php?subjectnumber=60) | 200 | 9263 | 3bd1d3620fb8527402dcd59ae3c1c5d5c4f6b2be5694b3423530631e1fec5aa0 |
| [open-vrma LICENSE.md](https://huggingface.co/datasets/Sanami/open-vrma/blob/9c72828e908cc314200a9abff7e2dffcc7a47208/LICENSE.md) | 200 | 3438 | 2ca9c1d444cb42763b8bca2a670d4dda005901a9290258b983a733148af0dd20 |
| 60_01.motion.json | 200 | 13819 | 22a3ec986be412e701005ba508e029fc392446259dcf5c57567f56fa669810cc |
| 60_01.vrma | 200 | 115644 | 8cfaf1617d34ca2f49fcfb7c91582701e793fc5a7404c5a52d846b4c12859fb0 |
| 60_02.motion.json | 200 | 11888 | 0b97ed6b504188b04532b41bd4907a2328b83983cd8d18ec65cb3c6b941af2b0 |
| 60_02.vrma | 200 | 108732 | 8fe39efd8905a29bd3e7bd89a44ff9b6198d4a74b4db7e9e32f1c16dcb83d534 |

CMU公式FAQ・トップの取得本文により、複製・改変・再配布・製品組込みが可能、素材単体の販売（変換後を含む）は不可と確認。元データと変換者のクレジットを保持する。open-vrmaの変換・メタデータはCC0だが、元素材の条件は変わらない。両クリップのlicense.spdxはLicenseRef-CMU-Mocap、元IDは各60_01/60_02。サンプルを一括クロールしない。

| クリップ | 長さ | 骨格 | チャンネル | 必須10骨の回転チャンネル | BPM推定/信頼度 |
|---|---:|---:|---:|---:|---|
| 60_01 | 18.6667秒 | 22 | 23 | 10/10（左右脚・膝・足・腕・肘・腰） | 82 / 0.38（候補164,41） |
| 60_02 | 17.4667秒 | 22 | 23 | 10/10（左右脚・膝・足・腕・肘・腰） | 86 / 0.33（候補172,43） |

両VRMAのGLBヘッダ、バージョン2、実サイズ、VRMC_vrm_animation拡張、必須10骨の個別node IDと回転チャンネルを検査合格。これは骨が存在しトラックがあることの確認であり、実際の可動量・接地・自然さの合格ではない。BPMの信頼度が低いため推定値をそのまま採用しない。元ASF/AMC/BVHとのフレーム単位比較は次の検証で行う。取得した原素材はリポジトリへ再配布していない。

### 利用許諾の再調査
| ソース | 証拠 | 判断 |
|---|---|---|
| StepMania Player.cpp | 3544行以降の許諾全文 | 改変・配布可、通知保持 |
| StepMania DancingCharacters.cpp | 末尾の許諾文 | 許諾条件を守り活用 |
| GenoView-InverseKinematics | LICENSE d69201e3e33c6132a2049e7022a137ca88ec597f | MIT |
| StepFever | LICENSE ad2e4e0dd70d0134fa2692be492f7edc16a476d8 | MIT |
| PULSEGRID | LICENSE 47b67fff5caaef0baa32a2a43c0f20ccf668ca36 | MIT |
| Dance Game Godot | LICENSE da56514f686d135fb0e0064b72abffe50ce767a2 | MIT |
| threejs-osc-dance | LICENSE e870dc6cf1c946da6f0517af0d608323379287db | MIT |
| Beat Bricks Live | LICENSE 261eeb9e9f8b2b4b0d119366dda99c6fd7d35c64 | Apache-2.0 |
| Motion Matching | LICENSE 8a054213763955ad7afd9bce8e6fe82b674da52c | MIT |
| three-vrm / VRMA | LICENSE ed87d5f2705cf27f2bba838cfb7aebaba004ba49 | MIT |
| Groovy | LICENSE da4a16f0bf3e93cb41a650d8c2bac62423e3de7e | MIT |
| JustMove | LICENSE 233a00ce7622dae5c608d2161895fb1f743bebdd | MIT |
| Dance Duel | README 112行にMIT表記、LICENSEなし | 比較のみ、直接移植保留 |
| 4koneko | README 43行にライセンスなしと明記 | 比較のみ、直接コピー禁止 |
| In-the-Browser | 全ツリーおよびREADME、許諾記載なし | 比較のみ |
| Yakuza Dancing Game | 全ツリーおよびREADME、許諾記載なし | 比較のみ |
| Clone Dance | 全ツリーおよびREADME、削除申立て記載のみ | 比較のみ |

調査済み23資料の本文・実コード取得は23/23（CMU公式HTTPを含む）。明確な許諾がないものは制約が判明したと記録し、直接移植しない。未確認のVRoid第三者ミラーの同一性、外部ゲームの個別素材許諾、実デモ動作、VRMへの適用試作・数値/目視比較は後続の工程で確認し、本実装への移行条件は解除しない。

### 再判定
工程01の資料本文・主要コードの取得と再調査は23/23。取得失敗のCMU本文と個別モーション2本は解消。利用許諾不明のコードは比較用途に限定する方針を決定。個別素材・実デモの全件検証までは終了していない。工程02の追加調査、03の実動作比較、04の失敗再現、05の最終活用決定、06の試作合格を経るまで本実装に進まない。ゲーム本体は変更していない。
