> 履歴・証拠専用。旧作業指示の再利用禁止。現行指示はmainの[制作16工程](../../production-roadmap-16.md)。旧指示削除前の証拠は [固定版](https://github.com/wakazo1985/dance/blob/9f19309147567b94f44205e521dc81b4702a121b/research/coordination/reports/01/20261214-1732-guard-reconcile-B-handoff.md)（blob 8494f984d712ac59bd55fb3a86440e7531ab9204）。

# A/01｜17:30統括後の実作業：stage-guard基準整合とBへの直接引継ぎ
2026-12-14 JST。これは統括・保護基準の整合であり、製品実装や品質合格の証明ではない。

## 実行・確認した変更
- 最新main `ROADMAP.md`：blob `e6202b1b8c0b7767aa6494d816bb8ff2a1e234f0`、[P01〜P12の5項目台帳を含む固定版](https://github.com/wakazo1985/dance/blob/97d1ab77edd8280e0501aa7d0cafa116d3831a60/ROADMAP.md)。
- main `research/stage-guard.py`：旧blob `936c3c92067155a6b2f197ea1c09a9a65b281914`。PROTECTEDのROADMAP SHAは旧 `51a91409c1bc10e4e709fe7fa312b93ba7fa009c` で不一致だった。
- 他の6保護対象（研究03ロードマップ、03-01品質ゲート、評価契約、AGENTS、index.html、avatar.js）のblob SHAは元のPROTECTEDと一致した。現行main ROADMAPだけが不一致。
- **AがROADMAPの指定SHA一箇所だけ更新**し、コミット `ee60d8a72bf904c88a0baa8784d6218669e6d8c6` に保存。更新後 `stage-guard.py` blob `c6730b8a05980cf87189ce8130bc79244129696d`。GitHub再取得により新PROTECTED `e6202b1b8c0b7767aa6494d816bb8ff2a1e234f0` とROADMAP実blobの一致を確認。既存の評価ロジック、テスト、合格基準は変更なし。
- `work/ddr` 作業枝を別途実読取したところ、この枝のROADMAP blobは `51a91409c1bc10e4e709fe7fa312b93ba7fa009c`、guard blob `936c3c92067155a6b2f197ea1c09a9a65b281914`、保護ハッシュは枝のROADMAPと**一致**。したがって旧ブランチを「mainのハッシュ不一致で作業禁止」と誤認しない。最新mainのガードを旧枝へ単独で移すこともしない。枝の実基準・保護条件を作業時再確認する。
- このセッションの実行環境からgithub.comへの接続がDNSエラーとなり、`stage-guard.py` のPython実行試験は未実施。GitHubのファイル内容とSHAの照合を済ませた。Actions追加起動なし、実行合格の偽装なし。

