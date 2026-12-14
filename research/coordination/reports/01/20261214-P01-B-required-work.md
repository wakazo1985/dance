# P01-A — B全必須作業の固定入力・受領照合
2026-12-14 JST / 基準 main 3b92d277723d84123e23fe74d03fb54b719f1b5e
現行ゲート: research/coordination/reports/01/20261214-production-handoff-gate.md (blob 7570d9f8c1ffec968e425f1fef06cc0530781714)。本書はP01-Aの既存要求を具体的なBの実作業に対応付けるもので、合格条件追加・後段着手・旧研究03への逆戻りではない。
## Aが実際に照合した固定入力
- P01-A仕様: e8a99621ce0d884dbb25d57db4457b6af18edb62
- 追加要求台帳: 9fafbba3d35140696a1089c922fa82e6d93fbd5d
- 既存23資料調査: c6e914cac16f20e239ab2ec8df882f07d092577d
- 追加技術調査: b1a79ff98625a53d0f15e715daa5d4ddf82f8c67
- 既存評価契約: e7144fcb81c8cc4672db199cb796cf0c71519d41
- index.html: 9c0c5d6de1b8126b52717c70cac5c448ef231446
- avatar.js: 7949e7015e05effa81d2389e40258622e0737e64
Aが現物を読み取り、既存の6機能IDと追加要求6件の対応（UI 3、AUDIO 2、VRM 1）を照合した。既存の音声時計、判定、VRM読込、表示、モーション選択の実コードが存在するため、Bにゼロからの調査を要求しない。
## Bが処理する6件（全件完了が正式引継ぎ条件）
|ID|B担当|Aが確認した利用可能な既存実体・根拠|残りの具体作業・P01成果|
|---|---|---|---|
|P01-B-01 F-DDR|02/08|index.html chart/audio/time/grade/press、StepMania Player.cpp、StepFever engine.ts、PULSEGRID chart.js の取得記録|現行の操作・譜面・判定・採点・停止再開を既存コードと対応付け、既存維持方式と参照技術の採否根拠を1表にする。未確定ホールド追加は現行要求と区別。既存3曲×5難易度を維持。|
|P01-B-02 F-MOTION|02/04/09|avatar.js event/animate/apply/frame、Beat Bricks Dancer/transition、MotionBricks SOMA engine.py、既存VRM・IK・モーション評価資料|既存のクリップ補間とリアルタイム推論を区別。モデル・ライセンス、ブラウザ実行方式、4レーン/成功/MISS/同時押し/待機/両足への適用根拠と不足を整理。旧研究の独立真値未達を隠さないが、P01で全品質実測を要求しない。|
|P01-B-03 F-AUDIO（ADD-04,05）|03/02/08/09|index.html audio/chart/time/grade、Web Audioの既存基準時計、PULSEGRID buildChart、既存拍検出の評価契約|プレイヤー音源登録・BPM/拍解析・譜面・SEの実現に使える実コード/公式APIを既存取得から照合し、不足技術のみ取得。入力音源、登録/保存、判定・操作音、BGM/SE区別について選択肢と根拠、権利を固定。|
|P01-B-04 F-UI（ADD-01,02,03）|07/08/02/09|index.html start/status/avatarStage/canvas、avatar.js PerspectiveCamera/fit/frame。既存のプレイ画面とVRM画角処理|タイトル→選曲/設定/開始の導線、背景動画の再生/同期/停止、全身画角とカメラ演出の実現根拠を画面構成案・既存公開技術の実体・負荷/権利とともに固定。既存画面を維持する範囲を明記。|
|P01-B-05 F-VRM（ADD-06）|02/04/07/09|avatar.js GLTFLoader/VRMLoaderPlugin/load/makeRig/clear/loadDefault、index.html vrmFile、three-vrm VRMHumanoid/VRMA実コード取得記録|VRM0.x/1.0・既存差替え維持の技術根拠、追加登録/選択/保存候補、失敗時処理、モデル/素材の権利と既存VLOID成果の適用可否を確認し固定。VLOID本体変更禁止。|
|P01-B-06 F-PERF|09/02|既存評価契約の100ms/50ms/30fps下限・60fps目標、単調時計とgetOutputTimestamp、osu-framework比較、MotionBricks/WebGPU/WASM既存研究|各機能の計測方法、既存実測と未測定の区別、基準環境・計測API・負荷の成立性を固定。既存数値を緩和せず実機計測は該当後段で行う。|
Bはこの6件を担当別新規報告に記録。既存証拠が十分ならその固定リンクと適合判断を用い、再収集を強制しない。必要なものだけ新規取得し実体・権利・出典・適用先・選択肢を残す。実装詳細の判断が後段に属する場合は具体的な範囲と根拠を明記し、仕様成立性の必須不足を後段に転嫁しない。
Bの正式受領用一覧は6件のID、固定報告パス/コミット、対応する要求ID、取得/既存実体の証拠、必須未処理の有無を含める。6/6の実体を再取得し、全必須条件を満たした場合のみREADY_FOR_Cを発行する。Cはこの一覧と固定成果を照合し、未完了ならC/12の救援作業を実施する。
## 現時点の統括判定
Aの6要求・追加6件と既存技術/コードの入力対応は完了。本書はAの作業成果でありBの技術収集完了・C設計完了・D検証完了ではない。最新mainに新方式のP01-Bの正式受領一覧がないためCへ渡さない。旧定時B/Cは成果未達。Bの次の実行は上記6件の実処理を最優先し、旧研究R-001/002だけで終わらせない。従来のゲートと救援割当・品質条件・費用制限を維持する。
