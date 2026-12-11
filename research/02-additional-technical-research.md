# 工程02：不足技術の追加WEB調査
2026-12-11。工程01の23資料を置換せず、両足接地、重心、全身ダンス、拍同期、品質検査の不足を埋める追加技術調査。ゲーム本体・既存仕様は変更しない。

## 新規に取得した実ソース
| No. | 出典・実ファイル | Blob SHA / 行数 | 活用箇所 |
|---|---|---|---|
| 01 | [vrm-game-starter FootIK.ts](https://github.com/norio/vrm-game-starter/blob/b14c236fd8150855348ad085b7820c298eac4b30/src/character/FootIK.ts) | 42e9a499f31727c6c9d4387dd0d91040c78d67a8 / 377 | 129–185行：左右の脚を別々に処理し、骨盤を下げてから脚IK、足の傾き補正。287行 solveTwoBoneIK。傾斜地用なのでダンスの水平接地ロックとは別。 |
| 02 | [vrm-game-starter FootIK.test.ts](https://github.com/norio/vrm-game-starter/blob/b14c236fd8150855348ad085b7820c298eac4b30/test/FootIK.test.ts) | bc8c8f45623a57d0f2ad8c4cbacc33fa5e4de262 / 125 | 足首到達、骨長維持、到達不能位置の制限、足の向き、膝の曲がる面、退化チェーンの6テストを試作時に活用。 |
| 03 | [ecctrl-vrm FootIK.ts](https://github.com/norio/ecctrl-vrm/blob/277a6f510213205bd84e1b7de5b53c51b3d2f49f/example/vrm/FootIK.ts) | cb8b15850ffae7b9457b082bc5926d556feccb41 / 358 | 139–194行：アニメーション後にIKと骨盤補正、補正後の更新順序。01と同系統の実装であり独立した検証証拠とはしない。 |
| 04 | [three-ws-motion ik.js](https://github.com/nirholas/three-ws-motion/blob/b989e14bcf8544591622f40fb439d1a3123eeec3/src/rig/ik.js) | b1c5b321a31c18f33cb8b666fa2f9095d58e89dc / 540 | solveTwoBone(61), solveArm(153), solveLeg(255), solveSpine(317), solveGaze(360), supportCentre(462), centreOfMass(498), balanceOffset(522)。左右支持の重み・全身IK・体幹・視線・推定重心。balanceErrorは支持領域境界ではなく中心からの距離なので厳密な安定性指標としてそのまま使わない。 |
| 05 | [three-ws-motion compose.js](https://github.com/nirholas/three-ws-motion/blob/b989e14bcf8544591622f40fb439d1a3123eeec3/src/compose.js) | be1ffc927edf4b3650b4e0b23eb2f676b991ed2f / 386 | 姿勢、体幹、移動の組み合わせ。文言による生成は今回のゲーム入力には不要。 |
| 06 | [Ekza Studio 両脚IK E2E](https://github.com/ekza-space/ekza-studio/blob/b7e3e92f25d2656caace50c0869aeef0d562dbf3/apps/web/e2e/m2a-01-leg-ik-holds-feet.spec.ts) | 6e7b4533804b389941db8b5ecf8d55d102241a02 / 68 | 両脚IK有効、骨盤を5cm下げる、膝の反応、片足を持ち上げて足の回転維持を確認するブラウザ検査の設計。 |
| 07 | [walk-cycle-animation dance_cmu.py](https://github.com/htlin222/walk-cycle-animation/blob/905d9f5acc7dc7c29f9e77995a2dba1039feb92e/analysis/dance_cmu.py) | 2d321764e6c6a40912291dfaf374ab383ecfc3e5 / 387 | CMU収録から全身周期・着拍を測定。左右の踵/つま先の高さと速度から接地を検出。サルサはリーダーとフォロワーを混ぜると足運びが相殺される。60/61番のBVHのFPS表記に不一致があるとのコード記載あり、公式原本と照合する。2D投影ベースなので3D VRM用に検証して適応。 |
| 08 | [walk-cycle-animation check_dance.py](https://github.com/htlin222/walk-cycle-animation/blob/905d9f5acc7dc7c29f9e77995a2dba1039feb92e/analysis/check_dance.py) | 267ef8435469321b414801b7002cedb04cfe994e / 56 | Chromiumでループ境界、左右の足滑り、床貫通、接地切替時の不連続、骨盤接続、NaNを実際の描画サンプラーから検査。元の2D用閾値をそのまま3Dに適用しない。 |
| 09 | [Rhythm-Dance SyncedDancer.cs](https://github.com/reakain/Rhythm-Dance/blob/4a985c73f8a536dc34b42e1da2e266f017650674/Rhythm-Dance/Assets/Rhythm-Dance/Scripts/SyncedDancer.cs) | 633851efac20932d0c44eb8924c82ebad018c987 / 137 | 4方向Poseトリガーと楽曲拍からアニメーション位相を直接指定する実装。自動時間進行と独立。成功/MISSの判定条件は既存ゲーム側で制御する。 |
| 10 | [v2fun-dance-game animated-avatar.js](https://github.com/V2Fun-Research/v2fun-dance-game/blob/9b3bb54036540eda6744f88e8b4b0e63fc004800/assets/starter/animated-avatar.js) | 187bb0f0ddfc7dbb152419a27441839df78bbc4a / 21 | 骨格とクリップ検査・全身サイズと床位置の正規化。音楽時刻でクリップ再生のみなので、入力連動ダンスの基盤としては採用しない。 |
| 11 | [EDGE eval_pfc.py](https://github.com/Stanford-TML/EDGE/blob/17c3428669ed6733edd9d8c66f7dc62060b8e46d/eval/eval_pfc.py) | acce16af71775bc7b694b8ad9bf624adb6b5f34e / 69 | 左右足の踵/つま先の水平速度とルート加速度の関係で物理的な不自然さを評価。30fps・Z-up前提。ゼロ加速度時の除算とrandom未importに注意。ゲームのY-upと実測時間刻みに対応させる。 |

## 追加調査で確定した試作の比較軸
1. VRMへの変換直後に左右の足首位置を別々に記録し、接地拘束前後を比較する。骨盤の上下・横移動を考慮し、片足だけに依存しない。実際のダンスでは踵・つま先のピボットや意図的な滑りも区別する。
2. 膝の曲がる面、骨長、足の向きを保持する。元実装の単体テスト6種類とEkzaのブラウザ試験をベースにする。
3. 既存Beat Bricksの4フレーム窓＋AI生成と、CMU実収録の周期・接地情報を比較。左右の支持足が切り替わる全身モーションを選ぶ。CMUのサルサは一人分を使い、別人の逆方向ステップを平均して打ち消さない。
4. 音声時計→拍位相→目標振付の順で同期。Rhythm-Danceの4入力トリガーを比較し、工程01のイベント世代管理でMISS後の遅延結果を破棄する。
5. 参照の左右脚、腕、腰、胸、頭の動作量と出力の動作量を比較し、動いているはずの部位が静止する異常を検出。接地滑り、床貫通、ループ境界、接地切替の速度不連続、姿勢破綻を録画・数値の両方で検証する。

## WEBで発見したが実コード調査の採用対象外または保留
EDGEの生成モデル全体、AIST++の音楽条件付きダンス研究、three-ws-retarget、VRM-LLM-mocap、音楽動画生成系。ブラウザ内の入力割り込み・低遅延・VRM骨格の要件が実コードと試作で確認できない場合は中核に採用しない。今回はEDGEの評価コードだけ取得した。

## 結果
新規8プロジェクト、主要ソース11ファイルの取得と技術比較。実ソースの単体/E2Eテスト内容を確認したが、今回それらを実行して合格したわけではない。工程03で公開コードの動作確認と比較を行う。工程06の試作・検証まで完了しない限り本実装へ進まない。今回の作業でゲーム本体は変更しない。
