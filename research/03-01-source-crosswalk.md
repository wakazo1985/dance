# 03-01 全資料・評価・入力契約クロスウォーク
2026-12-11。既出31件、接地追加7件、後続5件を一覧化。以前の調査台帳と元実ファイル取得結果を再利用。全43件は用途・確認範囲の照合対象であり、43件の全テストを新規実行したという意味ではない。AIST++記事・Kovar論文は補助資料として既存台帳に保持。

|No|資料|証拠・確認ファイル|元評価/設定|制約|
|---|---|---|---|---|
|1|StepMania Player|01-source-audit.md / Player.cpp|既定5段階時間窓、判定済行|入力判定のみ|
|2|StepMania DancingCharacters|01-source-audit.md / DancingCharacters.cpp|rest/warmup/dance、60〜300 BPMから再生倍率0.75〜1.5|自動成功振付は不採用|
|3|StepFever|03-source-evaluation-criteria.md / engine.ts|元判定境界、時計・実AudioWorklet比較|実描画/物理音響は未測定|
|4|In-the-Browser|03-source-evaluation-criteria.md / game.js|判定距離20/30/40/50/60|元Canvas実描画 run48819924531。pxをmsへ転用しない|
|5|4koneko|01-source-audit.md / renderer.js|4レーン・ホールド描画|元PIXI6.3.2描画成功 run48819479282、全ゲームとは別|
|6|PULSEGRID|03-source-evaluation-criteria.md / chart.js|45/90/140ms、外側190ms|譜面と時刻比較、MP3解析ではない|
|7|Dance Game Godot|03-source-evaluation-criteria.md / game.gd|3MISS停止|1MISS要求に不適合|
|8|Yakuza Dancing Game|01-source-audit.md / DancerController.cs|Random.Rangeと振付重複回避|範囲外問題、乱数依存不採用|
|9|Dance Duel|03-source-evaluation-criteria.md / main.js|40px判定、特殊振付10秒|対戦・MISS継続は不採用|
|10|threejs-osc-dance|03-source-evaluation-criteria.md / index.html|拍数に応じた速度、重み下限0.01、30Hzサンプル|切替と合成のみ|
|11|Beat Bricks Live|03-source-evaluation-criteria.md / test_game.mjs,test_beats.mjs|骨盤隣接15cm未満、停止1秒未満、拍検出元テスト|30Hz・元ゲーム条件。MISS仕様は別|
|12|MotionBricks|03-source-evaluation-criteria.md / test_soma_generation.py,test_foot_contacts.py|端点1e-4m/1e-3rad、4接地信号|SOMAの契約とVRM変換の別検査|
|13|Motion Matching|01-source-audit.md / controller.cpp|接地状態と慣性化、足基準2cm。元慣性化 run48819580565|設定値であって合格滑り量ではない|
|14|GenoView|01-source-audit.md / genoview.c|独立left/rightLockState、IK120既存検査|接地処理の候補、全連続品質未検証|
|15|three-vrm|03-input-contract-audit.md / VRMHumanoid.ts|normalized→raw同期、元119合格2TODO|モデル別校正必須|
|16|VRMA loader|03-comparison-handoff.md / loader-plugin.html|公式ローダー・Mixer、実VRM再生4条件|固定VRMA/実VRM再生4条件と元原本/配布時刻の差を既存台帳で区別|
|17|VRoid公式|01-source-audit.md / 公式仕様|モデル仕様・利用条件|評価値は定義しない|
|18|CMU mocap|01-source-audit.md / 公式subject60|実収録参照、元ID|原本・C3D取得済み run48795360580/48799620502、独立足圧なし|
|19|open-vrma|01-source-audit.md / motion.json,VRMA|推定タグ・元素材ID、実データ4条件|推定接地は正解ラベルではない|
|20|Groovy|03-source-evaluation-criteria.md / comparison.test.ts,movement.test.ts|同姿勢≈1、位置/スケール不変>0.95|2D評価のみ|
|21|JustMove|03-source-evaluation-criteria.md / game.js|左右別動作、肩幅正規化|2D奥行き制約|
|22|Clone Dance|03-source-evaluation-criteria.md / pose_extractor.py|動画フレーム時刻・角度|元heavyモデル実動画抽出 run48821255258、49.5%検出、元PTS逆転 run48822433661。正解参照用途不採用|
|23|GitHub Pages|01-source-audit.md / 公式|配布・CI|振付品質の基準ではない|
|24|vrm-game-starter|02-additional-technical-research.md / FootIK.test.ts|到達1mm、骨長1e-6m、方向1e-3rad未満|合成IK元テスト|
|25|ecctrl-vrm|02-additional-technical-research.md / FootIK.ts|IK_EPSILON=1e-4、傾斜1.1rad、足傾き0.6rad|地形用設定、同系統|
|26|three-ws-motion|02-additional-technical-research.md / rig.test.js|元静止balanceError<2cm、深い傾き>8cm|支持中心距離でありダンス重心の合否にしない|
|27|Ekza Studio|02-additional-technical-research.md / m2a-01-leg-ik-holds-feet.spec.ts|腰5cm下げ足世界変換1e-6、膝前進>1mm、復元1e-7|Polybot静止編集|
|28|walk-cycle-animation|02-additional-technical-research.md / check_dance.py|seam 3e-4、滑り1e-3脚長/s、床-1e-3脚長、接地切替超過0|2D元サンプラー、3Dへ無断転用しない|
|29|Rhythm-Dance|02-additional-technical-research.md / SyncedDancer.cs|2拍ループ・4入力トリガー、拍位相|既存イベント解除/位相不具合を保持|
|30|V2Fun|02-additional-technical-research.md / animated-avatar.js|正のクリップ長・骨格必須、hold/loop/fit|入力駆動生成ではない|
|31|EDGE|03-source-evaluation-criteria.md / eval_pfc.py|両足水平変位×正規化骨盤加速度|30Hz/Z-up、ゼロ除算、絶対閾値なし|
|32|AnimStudio|03-cross-domain-contact-research.md / contacts.js|元歩行5mm/2mm、支点ごとのfootReport|元6/6 run48772770958、実ダンス不合格保持|
|33|video2mocap|03-source-evaluation-criteria.md / test_core.py,metrics.py|平均水平速度、静止0.5cm/s・歩行2cm/s未満|合成元テスト|
|34|UnderPressure|03-cross-domain-contact-research.md / footskate.py,metrics.py|RMSE/MSLE/BCE/Fscore、踵/前足部独立|実足圧比較 run48793433533、Cleaner元300フレーム実行 run48818417928。足圧のないVRMは正解にしない|
|35|ozz-animation|03-cross-domain-contact-research.md / ik_two_bone_job_tests.cc|到達検査1e-2、回転成分許容2e-3|元3テストスイート成功 run48819379990、実ダンス未合格|
|36|SOMA Retargeter|03-cross-domain-contact-research.md / contact_phase.py,documentation/foot-contact.md|速度/jerk/足裏法線、信頼度0.5、床許容0.03m|元投影CPU/Warp成功 run48818417928、元接地の静止失敗 run48815703090、ロボット用|
|37|GMR|03-cross-domain-contact-research.md / tests/test_retarget_regression.py|元タスク追従許容0.05、ノルム1e-6|ロボット基準、元locked 7/7 run48817167668|
|38|footskate_reducer|03-cross-domain-contact-research.md / ground_detector/inference.py,test.py|7フレーム既定、確率0.5、F1評価|元デモ69フレームCPU実行 run48817767021、教師ラベルなし|
|39|IK-test|[src/ik.ts](https://github.com/MULUALEM-TEKLE/IK-test/blob/6309933541bfa704b0a96e36cbbe80708083727a/src/ik.ts)、[元テスト](https://github.com/MULUALEM-TEKLE/IK-test/blob/6309933541bfa704b0a96e36cbbe80708083727a/src/ik.test.ts) run48820726693|二骨到達1mm・骨長1e-6・解除時連続1cm未満等、EPS=1e-8|元テスト成功、4接地領域対応ではない。以前の実VRM不合格記述の出典は未確認|
|40|Kimodo|03-input-contract-audit.md / BindingsPython.cpp,foot_skate.py|4接地、wxyz、制約入力、接地速度評価|元C++実VRM不合格 run48774661620、元PyTorch評価クラス実行成功 run48818417928|
|41|osu-framework|03-source-evaluation-criteria.md / TestSceneLatency.cs,FrameTimeDisplay.cs|入力で画面点滅、負荷別FPS/jitter|元build成功 run48817167668、固定遅延閾値なし、実表示未測定|
|42|VirtuosoCircuit|03-source-evaluation-criteria.md / clock.test.ts,calibration.test.ts|20停止再開ドリフト0、中央値補正|偽時計元テスト398/398 run48817167668|
|43|mir_eval|03-source-evaluation-criteria.md / beat.f_measure API|70ms既定対応幅、F値|元0.8.2境界検査5/5 run48817167668。固定合格下限なし|

## 03-01の出力と残件
- [評価基準の詳細台帳](03-source-evaluation-criteria.md)、[入力契約](03-input-contract-audit.md)、[元実行証拠](03-comparison-handoff.md)、[追加技術](03-cross-domain-contact-research.md) を相互参照。入力時刻、骨格・座標、4接地チャンネル、目標制約、処理方式を整理済み。
- 既存資料を全件照合し、元コードの設定値、元テストの合否条件、元実測、ユーザー要件を区別した。実VRMの足接地・重心・映像同期・入力応答の普遍的な絶対閾値は確認できない。そこで正式評価値は保留し、03-02で取得する参照データと元評価関数による比較で根拠を作る。数値を無断で決定しない。
- 03-01の資料照合タスクは整理済み。正式基準未確定を合格に置き換えない。元データ・メッシュが未取得のため03-02の基準データ確立が必要。工程03全体は未完了。新規の動作実験、本体改修は実施していない。

## 2026-12-12 追加の照合確定
最新版は[03-01-gate.md](03-01-gate.md)と[03-01-evaluation-contract.md](03-01-evaluation-contract.md)。上表旧残件のうち元コード確認、データ参照と適用限界が確認できたものを更新。Clone Danceの動画は元PTS逆転があるため独立正解として採用しない。旧不足を解消するため別素材の正解を捏造しない。元ソフトの不合格はゲーム側の問題を解決したことを意味しない。
