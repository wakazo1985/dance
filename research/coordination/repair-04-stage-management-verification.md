# 修正04 検証管理の不整合修正・実行証拠
2026-12-15 JST
## 原因と是正
- 旧stage-guardはCURRENT=03-03の研究判定を現行着手許可として扱い、旧F-*並行制作も許可していた。現行制作16工程の01未合格、旧研究03-02未完了と矛盾。
- 保護対象7件中3件は旧運用文書SHAを参照。旧blobの本文をGitHubから取得し現行文書と差分照合。01でユーザー承認済みの運用撤廃・役割・順序修正に対応する3文書だけの基準SHAを更新し、残り4件を維持。製品要求・品質基準・保護本体・既存テストの変更なし。
- stage-evidence.jsonのstageを旧研究の現在の未完了参照03-02、production_stageを現行01、contact_evaluation_stageを既存03-03測定の対象として分離。既存contact/fixture/virtual/releaseデータは全値一致。matched_fixed_support=nullを維持。03-02-gate.mdの固定SHAと独立参照未検証、床貫通82フレーム・最大0.109077863mを参照記録。品質測定を作り替えていない。
- 旧評価関数・既存16単体テストをそのまま維持。実際のCLI許可判定をcurrent_decisionに接続し、旧研究・旧並行制作・制作02以降・01完了を拒否。01のworkは工程範囲のみを示し、正式割当と所有範囲の承認は別。整合監査と品質合格を分離。自己申告真値の拒否維持。
- 修正commit 9ba8618dca56b461c16c7f710c3ed6c1aaa2433c。変更ファイルはstage-guard.pyとstage-evidence.jsonのみ。
## 実際のPython検査
- ローカルPython 3.13.5で実行。GitHubから得た元guard本文と元JSONをローカルで復元し、元blob SHA ef7971c5aba6deba00c2a7e37e0a03fa43fadb5c / 4fb50c07b2d0d3ab405a1458f779660d2a963cf8 と完全一致を検証。
- 元コードの既存16テスト：16/16 OK。修正後の同じ既存16テスト：16/16 OK。既存テストクラス本文一致。
- 追加局所検査：14/14 PASS。実際のPython関数を元・新コードと実証データで実行。検査項目：
  1. 元証拠blob一致
  2. 旧03-03着手許可の再現
  3. 旧並行制作許可の再現
  4. 既存contact判定UNVERIFIED・未検証12件完全一致
  5. 全既存測定値一致
  6. 旧研究・F-*のwork/complete全拒否
  7. 制作01のwork範囲のみ許可・制作02〜16と01完了拒否
  8. stage/production_stage/contact_evaluation_stage不整合拒否
  9. 保護文書不一致拒否
  10. 自己申告による固定支点真値拒否
  11. 床貫通82・最大0.109077863m維持
  12. CLI auditの整合成功と品質UNVERIFIEDを分離
  13. CLI旧研究/並行制作/制作02の拒否
  14. CLI既定01のwork許可・01完了拒否
- CLI検査に限りintegrity()の戻り値を空リストに置換。実ファイルの保護SHAは下記GitHub照合で独立に確認した。実際のCI/外部artifactの再実行は今回なし。元matrixの実測証拠と判定を変更していない。
- Python検査済みファイルのSHAとmain上の保存済みblob一致：guard f30d11f8124dfe86db91a9c4e7bce480164fbc10、evidence 4246e9cb42f5719cf0114fd3d4f7216a72b2f5f0。
## 保護対象・判定結果
|ファイル|現在の固定blob|照合|
|---|---|---|
|ROADMAP.md|958e604622bca53f3d17345d78e44491556e4b7d|PASS|
|research/03-roadmap.md|a7f56b6ec713fb1e76f8616cf5181fee85f889a2|PASS|
|research/03-01-quality-gate.py|dd796b55c70d1f39adbfe09045117636b5642b15|PASS|
|research/03-01-evaluation-contract.md|e7144fcb81c8cc4672db199cb796cf0c71519d41|PASS|
|AGENTS.md|f3e15d766b8950d6d6b0f4f85e7a765d79a28331|PASS|
|index.html|9c0c5d6de1b8126b52717c70cac5c448ef231446|PASS|
|avatar.js|7949e7015e05effa81d2389e40258622e0737e64|PASS|
- 7/7一致。旧参照03-02 gate 39b401734259d64fc2dd8d2f0267a4ba3fb18c71、制作16工程 4299ce330cbb231676a95faef10232b8f2a2cca8、workflow dc1ec8d1c1b81353b11b3371bbaada7d720b7610 は変更なし。
- contact acceptance=UNVERIFIED、failed=[]、unverified=12（same-condition independent fixed-support and intent reference、four-region fixed-support confusion、independent coverage: airborne/pivot/intentional_slide/jump、false_locks、missed_support_events、airborne_false_locks、nonpivot_false_locks、intentional_slide_false_locks、jump_false_locks）。旧研究03-02および制作01は未合格のまま。
- 残件：既存stage-guard.ymlのdefault 03-03およびpush/PRでwork 03-03を成功必須とする旧CI処理は現行ガードの拒否と不整合。06のActions修正対象として具体的に引き継ぐ。04ではworkflow・公開設定・既存テスト変更なし。Actions追加起動なし。定時実行の検証なし。
