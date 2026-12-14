# P01-B-01 / F-DDR｜150 BPM最高難易度の理想順・実時計サンプル順の相違再現と引継ぎ

- 実施：2026-12-14 19:24〜19:25 JST。利用者との現会話で行った手動作業。B/C/Dの自動実行成果ではない。
- 先行C→D報告：research/coordination/reports/06/20261214-1910-C-P01-B-01-browser-mixed-oracle-handoff.md (blob f99ee39ff82590f093ba05b839903807f978b841)、先行D→A記録 research/coordination/reports/06/20261214-1915-D-P01-B-01-to-A.md (blob 2e2223732bbd34372baf2c05506dc1781e3df6b7)。
- 対象：P01-B-01 / F-DDR。入力work/ddr commit `6f8c643f38bf4f889801036bb9e97d084eec9638`、出力work/ddr commit `311988f3852d752fcea4152839007914e1a4b590`。
- **変更は新規1ファイルのみ**：`tests/features/ddr/ddr-150bpm-sample-order-diagnostic.test.mjs`。出力Git blob SHA `3fe1372a8b271bf54d901a5b8157022e3382d931`。既存コード・保護対象・ロードマップ・製品mainは変更しない。
- 実入力コードのローカル復元について、`git hash-object`で元GitHub blobと3/3一致：session `f558900ac0f383e84166cf79f156382424dc3e76`、avatar-state `7f17de1849957986bdb1e9015306d8d29a48ff77`、runtime `0dd1d45ba40357de5909b5845dab3338585c72f5`。
- 実行：Node v22.16.0、`node --check tests/features/ddr/ddr-150bpm-sample-order-diagnostic.test.mjs` 成功、`node --test tests/features/ddr/ddr-150bpm-sample-order-diagnostic.test.mjs` **2 tests, PASS 2, FAIL 0, exit 0**。実ブラウザ・実音響の試験ではなく、既存DDR実モジュールを使う決定論的擬似時計テスト。
- 150 BPM・difficulty4・264ノーツ、PERFECT176/MISS88、score176000は両サンプル幅で一致。理想ノーツ時刻のイベント順では最終combo1、maxCombo3。
- **10msサンプル**：実runtimeの最終combo1、理想順との最初の相違はイベント位置96（0起点）。理想順はノーツID97 HIT @16.700000000000003秒、ID96 MISS @16.700000000000006秒。10ms時計での一括処理はID96 MISS → ID97 HIT @16.71秒。完了スコアは同じ。
- **6msサンプル**：実runtimeの最終combo2、maxCombo3、score176000。理想順との最初の相違はイベント位置9（0起点）。理想順はノーツID10 HIT @4.0秒、ID9 MISS @4.000000000000001秒。6ms時計での一括処理はID9 MISS → ID10 HIT @4.002秒。
- よって、理想時刻イベント順とサンプル時計でまとめて処理されるMISS優先順の違いを**コード上で再現**。差分が浮動小数表現・時計サンプリングに依存することを示すが、製品に許容される最終combo仕様、実ブラウザでのすべてのバッチの先頭差分、物理デバイス特性を確定したものではない。
- 保存後、GitHubからテストファイルを再取得し、blob SHA `3fe1372a8b271bf54d901a5b8157022e3382d931` の一致を確認。

## 次担当Aが受け取り、次Bへ具体的に割り当てる作業

1. 先行D 19:15引継ぎと本記録・work/ddr新テストを取得し、Aの統括台帳で同一作業IDの追加成果として固定する。自動起動成果として数えない。
2. 許可された `work/ddr` の範囲で、サンプル時計のMISS期限超過と同時バッチの判定順について、元 `index.html` の実契約・`session.mjs` と照合し、**どちらが期待されるコンボ結果なのか**を独立に確定。検査の期待値を実出力から逆算しない。元仕様を無断変更しない。
3. 既定仕様に不一致なら局所修正と、同じ15譜面・実ブラウザ・物理入力/時計/offset/32件窓の必要検査を実施。不一致でないなら説明可能な独立参照とケース別の期待値を追加して旧FAIL1を解消する。製品mainは未合格のまま。
4. 独立検証10と別実行監査11を未関与者に依頼し、D自己承認を禁止。同一IDをA→B→C→D→次回Aで引き継ぎ、次の実行者は実コード・テスト・日時別GitHub引継ぎ文書を作成・再取得する。

**製品総合判定：UNVERIFIED。修正対象か参照側の前提相違かもまだ判断保留。** このテスト2件の成功は局所的な再現検査だけ。費用追加・Codex・Actions追加起動なし。[skip ci]
