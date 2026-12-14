# B/08｜P01-B-01 / F-DDR — 混合入力の独立期待順・コンボ検査
- 担当：B 収集・最適化／実装（08）。予定枠 2026-12-14 18:45 JST。手動の利用者による再開指示に基づく実行。定時起動ではない。開始秒は未取得、試験・コード保存後に時刻源で18:52:20 JSTを確認。
- Aの前担当引継ぎ：research/coordination/reports/01/20261214-1830-A-P01-B-01-execution.md @8ce46bb3566a7c362245ff878d1fe734e22ea975 / blob 68da8142f81f7d68d09a6a2e75784fa9fd6b5a36。最新main開始 8ce46bb3566a7c362245ff878d1fe734e22ea975。保存前main 8ce46bb3566a7c362245ff878d1fe734e22ea975。入力work/ddr 5ad7460eb574f74893f78634fe961836e09336db。
- ROADMAP b3a1a39d59cd57e4d52e907b6626000686d5cce9、AGENTS 3a578310a7f6fc07cdf5ee6b47908510b52784bb、03-roadmap bde402a241678a071fc9dbc51d29de7c7e3f1df1、評価契約 e7144fcb81c8cc4672db199cb796cf0c71519d41、追加要求 9fafbba3d35140696a1089c922fa82e6d93fbd5d、main guard ef7971c5aba6deba00c2a7e37e0a03fa43fadb5c、evidence 4fb50c07b2d0d3ab405a1458f779660d2a963cf8 はGitHub tree SHAを既読版・A最新ログと照合し一致。既読長文の再取得は省略。Cのブラウザ45ケースとDの既存成果をA指示経由で継承し再実行しない。
- 実取得した入力：session.mjs f558900ac0f383e84166cf79f156382424dc3e76、runtime.mjs 0dd1d45ba40357de5909b5845dab3338585c72f5、avatar-state.mjs 7f17de1849957986bdb1e9015306d8d29a48ff77。3ファイルをローカル復元しgit hash-objectで3/3一致。
## 実変更・結果
- Aの指定どおり新規1ファイル [tests/features/ddr/b-mixed-combo-oracle.test.mjs](https://github.com/wakazo1985/dance/blob/22958b4e5960e1799c7cfecf3dcaed0454c08f49/tests/features/ddr/b-mixed-combo-oracle.test.mjs) を作成。出力commit 22958b4e5960e1799c7cfecf3dcaed0454c08f49 / blob ae36121a75d23cffa4d7f9e4828dff5a3afbfdf3。ローカル実行ファイルのblobとGitHub再取得一致。保存時に入力3blob・同名不存在を照合して親SHAに対してfast-forward更新。既存本体・テスト・保護対象の変更なし。
- Cの実イベントから期待コンボを再計算する自己整合検査の不足を補う。既存3曲×5難易度の譜面を入力とし、3ノーツごとにMISS、残りは正時刻に押す。既存GOOD窓の直後の最小表現可能時刻を独立に計算し、同時刻MISS優先・譜面順の期待イベント列と得点・combo/maxComboを実行前に全件作成。実runtimeの時計・入力を駆動し、各時刻のイベントprefix・得点・コンボ・avatarの直近32件を期待列と比較。全2196ノーツ（1464成功・732MISS）。既存仕様・判定幅を変更しない。第三者コード追加なし。
- Node v22.16.0。実コマンド: node --test tests/features/ddr/b-mixed-combo-oracle.test.mjs 。終了0。
```
1..15
# tests 15
# suites 0
# pass 15
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 947.556062
```
- PASS：B自己試験15/15。FAIL 0。模擬時計での独立期待値検査であり、製品の独立承認ではない。以前のC45ケースの再実行・製品統合は行っていない。
## Cへの同一ID引継ぎ
- 次担当C、P01-B-01 / F-DDR、work/ddr 22958b4e5960e1799c7cfecf3dcaed0454c08f49。上記新規テストを固定入力にし、既存Cブラウザ45件の期待コンボ不足に対して本試験の期待列を参照。次の未検証は実ブラウザでの独立期待順との比較、実キー/タッチ/ゲームパッド、補正変更、実音響、VRM、32件超未消費、既存製品回帰。Cは最新Aの割当・許可範囲のfeatures/ddr/、tests/features/ddr/内で競合しない残件を直接実行。D独立検証・別実行監査→Aへ。全体UNVERIFIED。
- Cタスク取得を実試行：NOT_FOUND: Error code: NOT_FOUND; Error: HTTP error prior to action invocation. HTTPException: 404: Action not found。C既存指示/時刻/Chatを保持し、取得不能につき直接更新しない。GitHubの本固定記録による引継ぎのみ、C受領・起動は未確認。前回作業なし報告の不足を今回補完したが前回の定時実行成功とは扱わない。
- 追加課金、Codex、有料API、Actions手動起動、main製品統合・公開、VLOID/ビトアス変更なし。[skip ci]。
