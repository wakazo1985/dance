# 工程03追加WEB調査：ダンスゲーム以外の接地・全身補正
2026-12-11。工程03未完了。ダンスゲーム内の足首固定だけを繰り返さない。映像制作、ブラウザCG編集、モーションキャプチャ、ゲームエンジンの汎用アニメーション、ロボットの動作変換を対象にWEB検索し、下記7リポジトリの実ファイル/ツリーを固定コミットで取得した。元のゲームは未変更。
## 不合格の根拠
[連続VRM検査](https://github.com/wakazo1985/dance/actions/runs/48771620817)：2170フレーム、4条件全不合格。最大足首水平変位44.59cm、同一足メッシュ頂点変位74.41cm、床貫通17.76cm。足首固定だけでは不足。頂点の固定測定は踵・前足部の支点変更も含むため、物理的滑りと同義ではないが旧基準は撤廃しない。元タグは推定。
## 実コード比較
|分野|固定ソース|確認箇所|適用限界|
|---|---|---|---|
|ブラウザCG編集|[AnimStudio contacts.js](https://github.com/Sheggyb/AnimStudio/blob/f61e3e08019a6223f10aceb5bc5df7fd9416c459/src/core/contacts.js) blob e12375b7848dc9cc0a702e61ff817460e9a761f4|findContacts 114, plantFeet 286: 左右別接地、踵→前足部支点の変更、アンカー継承、床下の補正、元足向き保持IK、ループ継ぎ目|クリップ全体処理、足首/つま先の骨を支点とする近似、実VRM未検査|
|映像・CG制作|[video2mocap footlock.py](https://github.com/freddysae0/video2mocap/blob/484bfc5747fc546170bd8051f5c3c878e3697f28/src/video2mocap/process/footlock.py) blob b03131ff67cc06547a33eb6219cc97a2d422108f、[contacts.py](https://github.com/freddysae0/video2mocap/blob/484bfc5747fc546170bd8051f5c3c878e3697f28/src/video2mocap/process/contacts.py)|lock_feet: 接触点を固定、毎フレームの足首との差分を残して踵上げを保持、前後コサイン補間、place_on_groundで地面を校正、検出マスクの短い欠損修復|Python、区間全体が必要。リアルタイム保証なし|
|足圧/CG研究|[UnderPressure footskate.py](https://github.com/InterDigitalInc/UnderPressure/blob/e7ab73e7466444f262ec1c55f2f26afe51168796/footskate.py) blob ee883899dabd8710482ad79d40666ac266de02ff|Feet.extendで左右前足部/踵の接触点追加、Cleaner.contacts_loss/vGRFs_loss/trajectory_lossを同時最適化。足圧推定と接地ラベルで従来の高さ速度のみの判定を補完|PyTorch全区間反復最適化、100ms以内の反応用途ではなく比較基準候補|
|汎用リアルタイムアニメーション|[ozz-animation sample_foot_ik.cc](https://github.com/guillaumeblanc/ozz-animation/blob/744eb9d99f606eda849acb0b1204f7a3dc20bca1/samples/foot_ik/sample_foot_ik.cc) blob 34e9f9cfa598b43680c3a0fc5187c604aaf40307|RaycastLegs 182, UpdateAnklesTarget 211, UpdatePelvisOffset 261, UpdateFootIK 291。地面法線と足の厚みから目標足首を求め、骨盤高さ、二骨IK、足の向きの順に処理|デモは接地/遊脚判定を別途要する。両足を常時固定しない|
|人型ロボット動作変換|[NVIDIA soma-retargeter contact_detection.py](https://github.com/NVIDIA/soma-retargeter/blob/cbdb2b494a2af82137bf9b6f15122d60167281c4/soma_retargeter/animation/contact_detection.py) blob 93f435112194990b9d55d39c4600de88c4c2c9cf、[contact_phase.py](https://github.com/NVIDIA/soma-retargeter/blob/cbdb2b494a2af82137bf9b6f15122d60167281c4/soma_retargeter/animation/contact_phase.py) blob e4b7a16f96d57347b3d2c2949503749795becb9f|detect_contacts_velocity_jerk 249、project_foot_landmarks 665。足首/つま先の骨位置ではなく局所踵・前足部・足裏法線を投影し接地を分類する。速度/ジャーク、足裏傾き、足高の受理条件|ロボット用、VRMの実メッシュでランドマーク校正と座標軸対応が必要|
|ロボット全身IK|[GMR motion_retarget.py](https://github.com/YanjieZe/GMR/blob/25f56db79ac411258b377b6d4ccba0c8ff3372ac/general_motion_retargeting/motion_retarget.py) blob 3fa6c4808f902dfae880f31e0aa93d6d99d17dfd|setup_retarget_configuration 111、update_targets 153、retarget 183: minkのFrameTask、全身の目標姿勢と速度制約を使った反復IK|ロボットモデル向け。足裏の接触を単独保証しない、VRM移植・実測未確認|
|映像復元研究|[footskate_reducer](https://github.com/vt-vl-lab/footskate_reducer/tree/1bf72e52838a2629e59128d6a49025077303b799)|ground_detector/net.py, inference.pyの所在をツリーで確認。研究は踵/つま先接触時の速度制約を時系列最適化|今回はツリーと論文概要まで。実関数の内部確認・実行は未完|
## 独立の研究資料
[University of Wisconsin: Footskate Cleanup for Motion Capture Editing](https://research.cs.wisc.edu/graphics/Gallery/kovar.vol/Cleanup/)：踵/前足部の独立接地と切替補間、膝の急変、到達不能時のルート調整を扱う。脚長変更を許すため今回の骨長保持条件にはそのまま適用しない。
## 次の比較
まずAnimStudioの元テスト6件（歩行接地、滑り、レイヤ保持、床貫通、足音、静止）とvideo2mocapの元coreテストを実行する。実VRM連続クリップへの転送は別検証。同じ足首固定だけの方式を繰り返さない。未達を合格へ変更しない。工程04には進まない。
