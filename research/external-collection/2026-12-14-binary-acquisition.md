# 追加実データ取得 2026-12-14
GroundLink固定版 b5357ec385c9f76f5d75a83e42cedb35f9818e7f の下記3本をGitHub API fetch_file(base64)で実取得。base64復号長は配布元のtree/contents sizeと一致、先頭はZIP系PKヘッダー。取得セッション内でバイトを確認したが永続バイナリ保存・内容解析・推論は未実施。配布権限/SMPL-X等の個別条件確認前に再配布しない。
|ファイル|bytes|Git blob SHA|
|---|---:|---|
|GRF/checkpoint/pretrained_s7_noshape.tar|4004158|de3e06eca6dcbf64017989888d32a5327395ae54|
|GRF/SampleData/S7/test/s007_20220705_hopping_1.pth|8562003|f4ca1d7c7b05baf898773cf500c25427870ab621|
|GRF/SampleData/s007/s007_20220705_hopping_1_stageii.npz|5417734|0f492b8d16c932488aaef7bfd63447c758624a89|
再取得URL: https://raw.githubusercontent.com/hanxingjian/GroundLink/b5357ec385c9f76f5d75a83e42cedb35f9818e7f/ に各パスを連結。git blob SHAは配布元メタデータ値（独立再計算未実施）。モデルは推定器であり真値でない。hoppingは固定支点やダンス滑走意図の独立ラベルではない。pickle/PyTorchの読み込みは安全なweights_only等の方式を確認すること。
GroundLink全体C3D/Forceの直接配布先:
https://csr.bu.edu/groundlink/groundlink_data/c3d/s001_c3d.zip
https://csr.bu.edu/groundlink/groundlink_data/force/s001_force.zip
Webのバイナリ取得失敗、container.downloadもforce ZIP取得失敗。コンテナcurlはraw.githubusercontent.com名前解決失敗。全量未取得。

## 固定支点・意図別の独立参照
Dryad 2025-01-02 https://doi.org/10.5061/dryad.dncjsxm8v 。10人×4指示動作×10周期、250Hz光学マーカーと1kHz GRF、左右足首・つま先XYZ(mm)・速度、時刻(ms)・試行番号、Mocap_tendu_1.csv、GRF_tendu_1.csv、MovRef_tendu.csv等。tenduは指示された足移動で、FRS/VL/FL/VR/FREが動作区間参考。公開ページはログインが必要と表示。CSV本体未取得。個別足裏4領域の固定点と全フレームの独立意図真値は未確認。元CMUへの真値転用禁止。
footskate_reducer DATASET.md blob 6aa6f05071f5a5c04bcfd5357adc7f1472653e37 を取得。完全注釈testと部分注釈MADS/Human3.6M。LT,LH,RT,RH→既存LH,LF,RH,RFは[1,0,3,2]、-1未知。 https://filebox.ece.vt.edu/~ylzou/wacv2020reducing/WACV2020_data.tar および https://drive.google.com/file/d/1sRFOHIea4lk79puN-epv28-Jq-h4i7wt/view 。配布本体未取得。接地と固定支点/意図は別。
BABEL https://babel.is.tue.mpg.de/data.html : AMASSに時間区間付き人手動作ラベル。slide/turn等の実ラベルの有無・対象足・時刻対応を実データで確認する候補。足裏の固定点・力計測ではない。未取得。
MOOF https://www.tnt.uni-hannover.de/tnt/dataset-moof : 足の3点2D注釈、ダンス映像含む。データ利用契約あり。3D固定支点・滑走意図の真値ではない。未取得。
次回は上記の独立意図と世界座標の固定支点を同時刻・同一収録で満たす素材のみ採用し、不足を別データで勝手に補わない。合否・工程変更なし。
