# 03-01 入力契約の実データ照合
2026-12-11。既存Kimodo比較artifact 16517778259の補正前4本2170フレームをNumPy/SciPyで検査。新規連続補正を実行していない。

## 元公開コード・公式契約
|出典|必要条件|既存データの対応・未解決|
|---|---|---|
|[VRM公式T-pose仕様](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/tpose.ja.md)|foot骨から足接地面への相対位置を校正できる|骨の高さをそのまま足裏とみなさない。実頂点の保存が必要|
|[three-vrm公式移行ガイド](https://pixiv.github.io/three-vrm/docs/documents/migration-guide-1.0.html)|normalized骨操作→VRM.update→raw骨同期|正規化骨とrawメッシュを分離し、スキニング後に計測|
|[MotionBricks foot_contact_renderer.py L199-241](https://github.com/NVlabs/motionbricks/blob/54fc563aeaaf819a753d72cc9fdc6713989cdd43/motionbricks/renderers/foot_contact_renderer.py#L199-L241)|Y-up/+Z向きバインド、足関節の子孫、支配ウェイト>0.5、つま先関節のZで足領域を分割、各関節ローカル座標|実モデルの方向一致、子孫関節とraw bind情報の完全取得は未実施|
|[同 _vertices_moved_by L318-322](https://github.com/NVlabs/motionbricks/blob/54fc563aeaaf819a753d72cc9fdc6713989cdd43/motionbricks/renderers/foot_contact_renderer.py#L318-L322)|足関節群へのウェイト合計>0.5の頂点|以前の検査はFoot/Toesだけ。子孫全体との一致未検証|
|[MotionBricks foot contact tests](https://github.com/NVlabs/motionbricks/blob/54fc563aeaaf819a753d72cc9fdc6713989cdd43/tests/motionbricks/test_foot_contacts.py#L162-L198)|toeで分割、関節ローカル化とworld復元を確認|元合成テストの条件。描画用輪郭のmargin、liftは物理接地点ではない|
|[Kimodo BindingsPython.cpp](https://github.com/nv-tlabs/kimodo/blob/e1c219c99b4b94ba48be1fb6a1cbc64ecee4c954/MotionCorrection/src/cpp/BindingsPython.cpp)|wxyz入力、固定局所骨長、4接地チャンネル、目標軌跡と制約マスク|既存wxyz変換あり。4信号は2信号の複製、全ゼロマスク。骨盤修正目標の入力未達|
|[Kimodo Utility.cpp](https://github.com/nv-tlabs/kimodo/blob/e1c219c99b4b94ba48be1fb6a1cbc64ecee4c954/MotionCorrection/src/cpp/AnimProcessing/Utility.cpp#L221-L263)|CorrectHipsYはfullBodyMaskに基づく目標位置補間|マスクは全身拘束でもあるため、骨盤Yだけを補正したい場合の副作用を元コードの最小テストで確認する。安易に全フレーム1にしない|

## 実測結果
入力JSONの54関節の親子順・有限値・4接地チャンネル配列・バインド姿勢足首からつま先への向きを検査した。SciPy Rotationでバインド姿勢FKを計算。ソース比較であり正式な品質合否ではない。
|VRM/素材|フレーム|非root局所オフセット最大差m|四元数ノルム最大誤差|左足首→つま先Z m|踵とつま先の異なる信号|
|---|---:|---:|---:|---:|---|
|0/60_01|560|1.982659e-5|1.716954e-5|0.09754395|なし|
|0/60_02|525|2.639860e-5|2.610107e-5|0.09754395|なし|
|1/60_01|560|2.036083e-5|1.765135e-5|0.11068928|なし|
|1/60_02|525|2.437917e-5|2.683102e-5|0.11068928|なし|
全件で親子順正常、非有限値0、つま先の直接親は足首（左48・右52）、右足も+Z。全4クリップで接地チャンネル0=1、2=3（要素ごとに完全一致）。現在の4信号は形式のみ一致し、独立した接地情報ではない。
元artifactのフィールドはmodel/id/names/parents/tags/rest/frames/contacts/rows/counts/floor。足頂点の個数とminHeight等は存在するが、バインド状態の全個別頂点、各頂点ウェイト、逆バインド行列、raw骨の各時刻変換が保存されていない。既存artifactだけでは元MotionBricksの輪郭関数を実VRMに対して再実行できない。旧計測値から推測で補わない。

## 次の検査の入力契約
元VRMからrawのbind頂点とスキンウェイト・関節子孫・逆バインド・normalized/raw対応表を取得、元MotionBricksの _vertices_moved_by / skeletal_mesh_sole_outlines を照合する。輪郭が描画目的であることと物理接地点の計測を区別し、ソースCMU原本とVRMAの4接地点の対応・正解付けを行う。これは03-02の作業であり、まだ開始しない。
03-01には他資料の評価方法と入力条件の網羅確認が残る。工程03未完了。本体未変更。
