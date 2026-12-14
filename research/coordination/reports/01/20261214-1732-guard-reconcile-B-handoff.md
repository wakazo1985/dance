# A/01｜17:30統括後の実作業：stage-guard基準整合とBへの直接引継ぎ
2026-12-14 JST。これは統括・保護基準の整合であり、製品実装や品質合格の証明ではない。

## 実行・確認した変更
- 最新main `ROADMAP.md`：blob `e6202b1b8c0b7767aa6494d816bb8ff2a1e234f0`、[P01〜P12の5項目台帳を含む固定版](https://github.com/wakazo1985/dance/blob/97d1ab77edd8280e0501aa7d0cafa116d3831a60/ROADMAP.md)。
- main `research/stage-guard.py`：旧blob `936c3c92067155a6b2f197ea1c09a9a65b281914`。PROTECTEDのROADMAP SHAは旧 `51a91409c1bc10e4e709fe7fa312b93ba7fa009c` で不一致だった。
- 他の6保護対象（研究03ロードマップ、03-01品質ゲート、評価契約、AGENTS、index.html、avatar.js）のblob SHAは元のPROTECTEDと一致した。現行main ROADMAPだけが不一致。
- **AがROADMAPの指定SHA一箇所だけ更新**し、コミット `ee60d8a72bf904c88a0baa8784d6218669e6d8c6` に保存。更新後 `stage-guard.py` blob `c6730b8a05980cf87189ce8130bc79244129696d`。GitHub再取得により新PROTECTED `e6202b1b8c0b7767aa6494d816bb8ff2a1e234f0` とROADMAP実blobの一致を確認。既存の評価ロジック、テスト、合格基準は変更なし。
- `work/ddr` 作業枝を別途実読取したところ、この枝のROADMAP blobは `51a91409c1bc10e4e709fe7fa312b93ba7fa009c`、guard blob `936c3c92067155a6b2f197ea1c09a9a65b281914`、保護ハッシュは枝のROADMAPと**一致**。したがって旧ブランチを「mainのハッシュ不一致で作業禁止」と誤認しない。最新mainのガードを旧枝へ単独で移すこともしない。枝の実基準・保護条件を作業時再確認する。
- このセッションの実行環境からgithub.comへの接続がDNSエラーとなり、`stage-guard.py` のPython実行試験は未実施。GitHubのファイル内容とSHAの照合を済ませた。Actions追加起動なし、実行合格の偽装なし。

## 次のBの直接実作業（毎時45分）
**作業ID P01-B-01 / F-DDR。** 前回Aが保存した [17:30割当](20261214-1730-dispatch.md) を本記録で更新する。Aは制作代行しない。最新mainと対象作業枝 `work/ddr` の双方、AGENTS、現行ロードマップP01〜P12詳細、評価契約、既存出典台帳、guard/evidence、前担当Dの実行履歴を取得し、他担当が完了した作業がないか確認する。

- 入力固定の実体：`index.html` blob `9c0c5d6de1b8126b52717c70cac5c448ef231446`、[03-01評価入力](../../../03-01-evaluation-contract.md) blob `e7144fcb81c8cc4672db199cb796cf0c71519d41`、[03-01ゲート](../../../03-01-gate.md) blob `ccfb92db8be21670109855bb5b84f11c2b9978a5`、StepMania/StepFever/PULSEGRID元コード取得・実行記録、元の17:30割当 blob `f71a0fe2d8ec2bd97c8a94efb449c5f190572040`。参照済み入力・成果は再取得強制しない。
- **具体操作**：既存音声時計、chart、判定、入力、得点、同時押し、停止再開の状態/関数を元参照と対応付ける。未整備の入出力契約を固定し、現行ゲームの変更なしに独立して確認できる譜面・入力判定・得点のテスト可能な実体/試作を作る。失敗や未実装ならその点を正確に記録し修正する。
- **書込可能範囲**：許可済み `work/ddr` の `features/ddr/` と `tests/features/ddr/` の新規/割当済みファイル、本人専用 `research/coordination/reports/NN/` の新規報告。他機能・既存index.html/avatar.js・既存テスト・公開設定を無断編集しない。元の許可範囲と一意のファイル所有を照合。
- **成果**：実ファイルへの固定参照、試作/実コード、実行できたテスト結果または実行制約、入力SHA・出力SHA、既存要求との対応、未完了箇所、次に実施する具体操作を保存。取得報告だけで終了しない。保存後Cへ同一作業IDの未完了部分を直接送達。完了済み成果は繰り返さない。
- **分岐**：Dの新規成果があればその残件を優先して継承。同一ファイルの競合編集禁止。DDRが依存で停止する場合は作業理由・障害・試行を固定し、許可済みの別機能F-AUDIO/UI/VRM/PERF等の独立可能な実作業を進める。
- **品質**：実装/試作の終了と品質合格は別。元の15譜面・既存回帰、全体の接地/生成・独立検証条件は維持。6件一括READY待ち、B専任の収集のみ、Cによる代行禁止、後工程一律停止を復活させない。C→D→次回Bの同一ID直接継続、D制作の自己承認禁止、10/11別実行を守る。

## A次回統括での判定
B/C/Dの前回確定SHAと次の新規実体をGitHubから再取得し、作業IDごとの残件・実行者・許可ファイル・検証者と失敗理由を更新する。「タスクcompleted」を実作業完了としない。追加課金、Codex、有料API、Actions追加起動、VLOID/ビトアス変更、未合格製品main統合・公開は禁止。
