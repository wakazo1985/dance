# 廃止済み旧運用記録

旧指示本文は削除済み。現行の作業指示・割当・着手許可には使用しない。現行の正本は [全16工程制作ロードマップ](../../production-roadmap-16.md) と [共通規則](../../../../AGENTS.md)。既存の品質条件・技術証拠・未達・ファイル所有範囲を変更しない。

過去の記録の検証用固定参照：[削除前の版](https://github.com/wakazo1985/dance/blob/0fff5ea2c8e0af23ed1234a6f80b7f35b35108dc/research/coordination/reports/01/20261214-automation-recovery.md)、blob `6cbc8183ba957736e897d56b87e7349642f642e7`。これは履歴の照合に限り、旧指示の再利用は禁止する。

## 障害の実証
Bの16:15予定の定時実行は16:18:49.810 JST開始、16:19:00.063 JST終了。スケジューラ上completedだが、実行結果本文にはGitHubの最新状態の照合および外部データ取得を実施できず、新規取得・保存・コミットなし、R-001/R-002未完了と記載。実行の完了と実作業の成功は異なる。原因（ツール不存在、権限、通信等）は本文からは特定できない。別途手動インライン実行で取得・保存した資料は[02](https://github.com/wakazo1985/dance/blob/38a97e8b738d28fcef746866a8106857c194b732/research/coordination/reports/02/20261214-162000-R-001-manual-run.md)、[04](https://github.com/wakazo1985/dance/blob/1b41e32f6f7bd1a0a51f55561f26266aa4030d65/research/coordination/reports/04/20261214-162001-R-002-manual-run.md)。定時実行の成果として計上しない。独立真値の不足は未解消。
