# 工程03 公開コード機能比較・動作確認台帳

範囲：既出23資料、追加8プロジェクト（11ファイル）。ゲーム本体の変更・試作の採用判断は別工程。静的読解、抽出関数の検査、上流アプリの実行、実モデルの描画は別の証拠とする。全ソースの全分岐を網羅したとはしない。

| No. | 資料 | 機能比較・実行証拠 | 残る検証／制約 |
|---|---|---|---|
| 1 | StepMania Player.cpp | [native](https://github.com/wakazo1985/dance/actions/runs/48746161322) 元JudgedRows 20000連続チェック、順不同・リサイズ・リセット、判定窓合格 | 全ゲーム・ホールド動作未実行 |
| 2 | DancingCharacters.cpp | 同上。元BPM計算120/150/174で.9375/1.03125/1.10625 | カメラ・状態機械全体未実行、初拍自動ダンスは要求外 |
| 3 | StepFever | [元テスト](https://github.com/wakazo1985/dance/actions/runs/48734559348) 65/65 | UI全体未検証 |
| 4 | In-the-Browser | 元getMoneyScoreを抽出、50/100→50.00、負値→0 | 実画面・入力全体未実行 |
| 5 | 4koneko | 元RendererをPIXIテストダブルで実行、4レーン・通常/ホールド3部品・消去 | 本物のPIXI描画未実行 |
| 6 | PULSEGRID | 元buildChart 3BPM×3難度、judgeFor境界 | MIDI実曲と全ゲーム未実行 |
| 7 | Dance Game Godot | [検査](https://github.com/wakazo1985/dance/actions/runs/48747570085) [再実行成功](https://github.com/wakazo1985/dance/actions/runs/48747809832) Godot3.5.2で元GDScriptを実行、1・2回目MISS継続、3回目停止 | 1MISS即待機の要求とは異なる。元ゲーム全体は未実行 |
| 8 | Yakuza Dancing Game | [再実行成功](https://github.com/wakazo1985/dance/actions/runs/48747809832) 元C#の切替、3種中Dance3を指定する範囲外バグ再現 | [補正版検査](https://github.com/wakazo1985/dance/actions/runs/48748236781) 合格（振付数0–10、拍飛び100回、イベント解除）。Unity APIダブル、実描画なし |
| 9 | Dance Duel | [ビルド](https://github.com/wakazo1985/dance/actions/runs/48740186753) 成功、元関数抽出で成功・誤キー・期限切れを確認 | MISSでダンス継続、通信と描画未検証 |
| 10 | threejs-osc-dance | 元calculateTimescale 120/150/174で1/1.25/1.45（2秒4拍） | レイヤ合成と描画未実行 |
| 11 | Beat Bricks Live | [元ブラウザ](https://github.com/wakazo1985/dance/actions/runs/48738239665) 10/10、[推論速度](https://github.com/wakazo1985/dance/actions/runs/48738834441) 20/20、12振付座標 | stage0のみ、元footlock.py自体は未実行 |
| 12 | NVIDIA MotionBricks | [公式モデル](https://github.com/wakazo1985/dance/actions/runs/48736479019) Python参照と比較、22frames/7tokens 最大1.1cm | Python全エンジン・GPU未実行 |
| 13 | Motion Matching | [元接地関数](https://github.com/wakazo1985/dance/actions/runs/48739706710) 3/3 | 元IK関数の実行、GUI全体未実施 |
| 14 | GenoView/Foot Locking | 同上、元接地関数3/3 | 元IK、GUI全体未実施 |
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
| Ekza Studio leg IK E2E | 実コード読解のみ | 元E2E未実行 |
| walk-cycle-animation dance_cmu.py/check_dance.py | 3曲×6条件 [Chromium](https://github.com/wakazo1985/dance/actions/runs/48734559348) | 2Dのため3D VRMではない |
| Rhythm-Dance SyncedDancer.cs | [再実行成功](https://github.com/wakazo1985/dance/actions/runs/48747809832) 4方向・通常拍同期成功、拍飛びとイベント解除バグ再現 | [補正版検査](https://github.com/wakazo1985/dance/actions/runs/48748236781) 合格（振付数0–10、拍飛び100回、イベント解除）。Unity APIダブル、実描画なし |
| V2Fun animated-avatar.js | 元関数をThree.js/GLTFダブルで実行、hold/loop/fit、空clip/複数clip/骨なし/高さ異常7条件合格 | 実描画なし |
| EDGE eval_pfc.py | [元関数](https://github.com/wakazo1985/dance/actions/runs/48746161322) 静止NaN、接地0、滑り11.1111。 [補正再検証](https://github.com/wakazo1985/dance/actions/runs/48746726258) 3/3合格、静止0、接地0、滑り11.1111 | Z-up30fps、実ダンスデータとY-up適応未検証 |

## 判定
工程03継続。上流コードの検証結果を、現行ゲームの修正成功と混同しない。不合格の補正試作は検証用に隔離し、本実装は行わない。

## 2026-12-11 追記
初回Unity/Godot検査は環境構築失敗。暗黙System名前空間の無効化、Godot版表示の終了コード・インポート環境を修正して48747809832で2ジョブ成功。これは元コードの不具合の再現を含む成功であり、元の全挙動を合格とするものではない。Unity補正は独立CI内のみ、Godotの3MISSは仕様差として記録する。現行ゲーム・試作ブランチには触れない。