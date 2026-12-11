# 工程03 比較検証の暫定集計（未完了）
2026-12-11。工程03の対象は公開コードの機能比較・動作確認。工程04=現行障害の再現と原因特定、05=活用方式決定、06=統合前の試作。採用決定・本実装・製品品質合格とは別。全31件の比較記録は揃ったが、必須の未達・未検証項目が残るため工程03を継続する。元アプリ全体の実行や全分岐網羅を完了とはしない。
## 全資料照合
| No | 資料 | 確認範囲と証拠 | 後続の用途・制約 |
|---|---|---|---|
|1|StepMania Player|[native](https://github.com/wakazo1985/dance/actions/runs/48746161322)、20000行連続、重複判定|同時押し/判定。全ゲーム・ホールド未実行|
|2|StepMania DancingCharacters|同runの元BPM関数|待機・拍同期。常時ダンス不適合、全状態未実行|
|3|StepFever|[65テスト](https://github.com/wakazo1985/dance/actions/runs/48734559348)、[実音声](https://github.com/wakazo1985/dance/actions/runs/48770271242)|時計・事前読み込み、実スピーカー/UI未検査|
|4|In-the-Browser|[台帳末尾の元Game検査](03-verification-matrix.md)、判定境界20/20、同時MISS欠落再現|UI比較、タイマー/判定方式は不適合|
|5|4koneko|元Renderer、PIXIダブル、4レーン、ホールド3部品|描画比較のみ、実PIXI未検査|
|6|PULSEGRID|[48譜面](03-pulsegrid-results.json)、10922ノーツ、[音声時計](03-pulsegrid-clock-results.json)|譜面候補。逐次発音停止時最大252ms遅延、MP3解析機能ではない|
|7|Dance Game Godot|[実GDScript](https://github.com/wakazo1985/dance/actions/runs/48747809832)|3MISSで停止、1MISS要求に不適合|
|8|Yakuza Dancing Game|[C#補正比較](https://github.com/wakazo1985/dance/actions/runs/48748236781)|範囲外バグと対処。Unity実描画なし|
|9|Dance Duel|[ビルド](https://github.com/wakazo1985/dance/actions/runs/48740186753)、元関数|MISSでダンス継続、対戦不要|
|10|threejs-osc-dance|[実レイヤ6/6](https://github.com/wakazo1985/dance/actions/runs/48764492141)|上下半身合成・拍速度。VRMで未検証、0.5秒fadeは即中断と異なる|
|11|Beat Bricks Live|[6ステージE2E](https://github.com/wakazo1985/dance/actions/runs/48750374021)、[足固定](https://github.com/wakazo1985/dance/actions/runs/48753664334)|全身生成・非同期・足固定。自動ダンス、待機内転、SOMAとVRM差|
|12|NVIDIA MotionBricks|[実ONNX/Python比較](https://github.com/wakazo1985/dance/actions/runs/48736479019)|生成・端点、GPU未実測、CPU遅延|
|13|Motion Matching|[元接地](https://github.com/wakazo1985/dance/actions/runs/48739706710)、[IK120](https://github.com/wakazo1985/dance/actions/runs/48749895741)|左右独立接地/慣性化。全連続遷移は未検証|
|14|GenoView|同runの元IK120、接地3条件|骨盤調整・足固定。実ダンス未検査|
|15|three-vrm|[元テスト119合格、2TODO](https://github.com/wakazo1985/dance/actions/runs/48736004176)|公式VRM骨格。2TODOは未完|
|16|VRMA loader|[公式再生4条件](https://github.com/wakazo1985/dance/actions/runs/48763381073)|参照再生。リアルタイム入力生成ではない|
|17|VRoid公式|[工程01](01-source-audit.md)、実VRMモデル比較|仕様・モデル選定。実行コードなし|
|18|CMU mocap|[工程01](01-source-audit.md)、元収録由来60_01/60_02のVRMA実行|人間動作基準。原ASF/AMCと変換後の一致は未確認|
|19|open-vrma|[実収録比較](https://github.com/wakazo1985/dance/actions/runs/48763381073)|23トラック、2素材。拍/接地タグの推定誤差に注意|
|20|Groovy|[86/86](https://github.com/wakazo1985/dance/actions/runs/48736004176)|2D角度評価、3Dの直接評価ではない|
|21|JustMove|[台帳](03-verification-matrix.md) 11条件合格、奥行き不可|左右独立動作の評価補助|
|22|Clone Dance|[元角度関数](https://github.com/wakazo1985/dance/actions/runs/48746161322)|2D動画評価。MediaPipe実動画未検査|
|23|GitHub Pages|[公開ジョブ](https://github.com/wakazo1985/dance/actions/runs/48746726255)|配布手順、振付技術ではない|
|24|vrm-game-starter|[6/6](https://github.com/wakazo1985/dance/actions/runs/48734559348)|VRM両脚IK、地形向け|
|25|ecctrl-vrm|[6+1](https://github.com/wakazo1985/dance/actions/runs/48748318716)|骨盤上下補正、異なる床高|
|26|three-ws-motion|[54/54](https://github.com/wakazo1985/dance/actions/runs/48734559348)、[2モデル待機](https://github.com/wakazo1985/dance/actions/runs/48760053700)|IK候補、元重心反復で横リズム約95%減、反復補正不採用|
|27|Ekza Studio|[実E2E](https://github.com/wakazo1985/dance/actions/runs/48748992151)|両脚IKエディタの検査方式|
|28|walk-cycle-animation|[3曲18/18](https://github.com/wakazo1985/dance/actions/runs/48734559348)|2D接地・ループ比較|
|29|Rhythm-Dance|[C#再検査](https://github.com/wakazo1985/dance/actions/runs/48748236781)|拍位相・イベント解除、Unityダブル|
|30|V2Fun|[台帳](03-verification-matrix.md)、元7条件|固定クリップ描画比較、入力駆動生成ではない|
|31|EDGE|[評価関数再検査](https://github.com/wakazo1985/dance/actions/runs/48746726258)|足滑り評価、ゼロ除算と座標系差|
## 工程03で継続する未解決事項と優先順
1. 待機の足閉じ：元SOMA内転で足幅20.01→11.08cm、現行VRM0では初期7.58→0.38cm、左右交差。[原因実測](https://github.com/wakazo1985/dance/actions/runs/48758142622)。元股関節回転と回転差分のみの転送が直接原因。現行ゲーム上の再現、変更範囲確定を04で行う。反復骨盤補正を再利用しない。
2. 連続ダンス接地：元足固定25cm設定は480独立SOMA区間で最大1.154cm、しかし誤ラベル・区間連結・実VRM靴底は未達。公式VRMAも足首の推定接地区間95/200のみ5cm以内。ピボットを分離して靴底で測る。現行ループ・実モデル連続比較へ渡す。
3. 重心：静止姿勢用推定COMを踊りに強制しない。元反復処理でリズム消失、VRM0の到達不能も発生。元の実収録全身動作を比較基準とする。自然な待機は未達。
4. 入力：現行15譜面2196ノーツ、108同時押し全件単一modeに上書き。MISS状態遷移は抽出検査済みだが実描画の中断、遅延AI結果の破棄は未検証。04で現行の再現手順と期待値を固定する。
5. 遅延：元WASM平均619.784ms、全20回100ms超。[実測](https://github.com/wakazo1985/dance/actions/runs/48738834441)。事前準備と初動分離は05/06で比較。GPU・利用者PCは未測定。
6. 楽曲追加：拍時刻配列/可変テンポの計算と生成は比較済み、元自動BPM検出は合成10条件中5のみ2%以内。未知音源の正しい拍推定と実音声映像同期は未達。
## 判定
**工程03未完了。工程04への移行を取り消す。** 31件の比較記録が揃ったことは必須項目の合格を意味しない。連続VRMダンス接地、自然な待機と重心、MISS時の描画中断、100ms以内の視覚反応開始、未知音源の拍検出と実音声映像同期、CMU原本比較等の未達・未検証を残す。先行する不合格の補正方式は再使用せず、公開元の実コードを根拠として同一品質条件で比較・再検査する。合格基準を引き下げない。工程04以降の作業・最終採用・本実装には進まない。
## 基準維持（実取得blob照合）
index.html 9c0c5d6de1b8126b52717c70cac5c448ef231446
avatar.js 7949e7015e05effa81d2389e40258622e0737e64
ROADMAP.md 3a15adab59c2243003561119a9618648ceb85986
.github/workflows/pages.yml 446f720ef4afea74c559dcf183fa10becdce9a7e
tests/browser.mjs 34acc615d8800796811956abf34616bc7113c726
全5件が基準と一致。研究用ファイルの追加・変更のみ。既存Pages workflowはmain pushにより別途起動する。
