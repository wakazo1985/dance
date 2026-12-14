# 02｜技術収集 — 設定受領
- 担当番号・担当名：02｜技術収集
- 種別：設定受領
- 対象工程：担当設定・共通管理の照合のみ（工程03の新規実行なし）
- 基準コミット・作業ブランチ：main b601e902188e6f2d754fb60a3f9b26fe8530dc25。報告先 main。試作枝 fix/grounded-dance-prototype は 88c143ba4632cde6a39a4e5d5f262398f943f3ec（参照のみ、統合・変更なし）。
- 作業内容・対象ファイル：ユーザーの担当別指示・共通15項目を [共通管理文書](https://github.com/wakazo1985/dance/blob/b601e902188e6f2d754fb60a3f9b26fe8530dc25/research/coordination/README.md)、[AGENTS.md](https://github.com/wakazo1985/dance/blob/b601e902188e6f2d754fb60a3f9b26fe8530dc25/AGENTS.md)、[ROADMAP.md](https://github.com/wakazo1985/dance/blob/b601e902188e6f2d754fb60a3f9b26fe8530dc25/ROADMAP.md)、[工程03](https://github.com/wakazo1985/dance/blob/b601e902188e6f2d754fb60a3f9b26fe8530dc25/research/03-roadmap.md)、[評価契約](https://github.com/wakazo1985/dance/blob/b601e902188e6f2d754fb60a3f9b26fe8530dc25/research/03-01-evaluation-contract.md)、[管理コード](https://github.com/wakazo1985/dance/blob/b601e902188e6f2d754fb60a3f9b26fe8530dc25/research/stage-guard.py)、[証拠](https://github.com/wakazo1985/dance/blob/b601e902188e6f2d754fb60a3f9b26fe8530dc25/research/stage-evidence.json) と照合。前基準06fac732からの差分は11担当の報告追加のみ。
- 新規取得・変更ファイル（固定リンク）：今回新設する本報告のみ。既存技術収集の記録は [初回](https://github.com/wakazo1985/dance/blob/b601e902188e6f2d754fb60a3f9b26fe8530dc25/research/external-collection/2026-12-14.md)、[バイナリ取得](https://github.com/wakazo1985/dance/blob/b601e902188e6f2d754fb60a3f9b26fe8530dc25/research/external-collection/2026-12-14-binary-acquisition.md)、[手動追加](https://github.com/wakazo1985/dance/blob/b601e902188e6f2d754fb60a3f9b26fe8530dc25/research/external-collection/2026-12-14-manual-02.md) を確認。上流データ新規取得・実装変更なし。
- 取得元・固定版・ライセンス：上記リポジトリ固定版の管理資料。新規外部技術取得なし、ライセンス判定対象外。公開リポジトリに再配布不可データ・秘密情報を保存しない。
- 検証方法・実測結果・証拠：GitHub APIによる実ファイル取得と文面照合。管理文書blob 86d65b0fc2a86e55b9da79c2b1b397a1f6ec748d、管理コードblob 111a9ec887849919fa386a5042dc27fa1a22af7c、証拠blob 4fb50c07b2d0d3ab405a1458f779660d2a963cf8。実行検査なし。
- 判定：対象外（ゲーム品質）。設定受領は確認済み、欠落なし。
- 未解決事項・制約：03-02未完了と管理コードCURRENT=03-03の矛盾。独立した同一条件の固定支点・滑走意図真値不足、床貫通82フレーム（最大0.109077863m）、matched_fixed_support=null。試作枝ではROADMAP.mdは取得できたが、AGENTS.md、research/03-roadmap.md、stage-guard.py、stage-evidence.json は404。mainの現行規則を維持。既存収集の未取得バイナリ・独立真値・利用条件は未解決のまま。既存Actions実行証拠の再検査は今回対象外。
- 追加課金の有無：なし（有料API・契約なし）。
- 引き継ぎ先・次の作業：01統括、13統括補佐。工程矛盾の判断は01に委ねる。02は許可済み調査範囲の未解決項目から再開し、04の素材担当と重複しないよう調整、成果は既存 research/external-collection/ と専用報告に固定リンクで記録。設計候補は05へ引き継ぎ、採用・実装・合否の独断なし。自動タスク変更なし。

## 担当別指示（4/4）
1. 国内外のWEB・GitHub・論文・公開技術を調査：受領。
2. 既存公開コード・AIモデル・ライブラリ・依存データを取得：受領。
3. 実ファイル・関数・固定コミット・利用条件を確認：受領。
4. 既存成果との重複を排除し、適用可能な工程を特定：受領。

必須成果物（4/4）：技術台帳、取得記録、コード対応表、採用候補・制約。
担当別禁止事項（3/3）：無断採用、本体への実装、URL列挙だけで完了扱い。
管理文書の02担当範囲と整合。上記は受領確認であり成果物の完成ではない。

## 全担当共通ルール（15/15）
1. wakazo1985/dance の既存成果継承、作り直し禁止。
2. 最新main、対象枝、AGENTS、ROADMAP、工程ロードマップ、検証証拠、既存成果を事前確認。
3. ロードマップ・合格条件・順序・使用技術の無断変更禁止。
4. 担当外作業・同一ファイル競合変更禁止。
5. 指定公開コード・技術優先、無断独自実装禁止。
6. 収集済み・合格済み・失敗済みの無意味な反復禁止。
7. 実ファイル・コード・データ・ログ・コミットを根拠にし、未確認を完了扱いしない。
8. 不合格・未検証を隠さず、条件緩和・制作自己申告だけでの合格禁止。
9. 工程03完了まで本体・既存テスト・公開設定の変更および後続実装先行禁止。
10. 03-02未完了と03-03管理コードの矛盾を統括へ報告し、独断変更しない。
11. 既存GitHub構成で出典・固定版・ライセンス・実行証拠・適用範囲・未解決事項を記録。
12. 統括へ引き継ぎ、途中経過を完成扱いせず、継続不能の制約を明記。
13. 有料API・追加課金・無断契約禁止。
14. 自動再開時は直前結果・未解決項目から再開。
15. ユーザー指示・既存AGENTS.md優先。

全15項目を受領。共通管理文書は連絡方法を規定するもので、工程・合格条件・実装許可の変更を認めない。今後は担当02専用の新規報告のみを作成し、既存成果の保存場所を維持する。
