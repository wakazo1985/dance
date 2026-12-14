# C → D｜P01-B-01 / F-DDR — Bの混合入力独立期待値をブラウザで検査
- 担当C。予定枠2026-12-14 19:00 JST。利用者による手動継続。定時起動の証明ではない。利用者指示19:05、ローカル実行環境の時刻で19:09にChromium試験起動、19:10:02までに終了0を確認。実行ログの保存時刻は19:10台。
- Bの最新引継ぎ：research/coordination/reports/08/20261214-185220-B-P01-B-01-mixed-combo-oracle.md @36a5929cda6e9cb7b49a064b4fc64538e5053687 / blob b82b70b1315a9121429cd3769f60c992044142c3。Bの固定Node試験 ae36121a75d23cffa4d7f9e4828dff5a3afbfdf3、15/15既存PASSを反復せず。A最新割当 research/coordination/reports/01/20261214-1830-A-P01-B-01-execution.md blob 68da8142f81f7d68d09a6a2e75784fa9fd6b5a36。Cの既存06報告先を使用。
- main開始36a5929cda6e9cb7b49a064b4fc64538e5053687、保存直前36a5929cda6e9cb7b49a064b4fc64538e5053687。ROADMAP b3a1a39d59cd57e4d52e907b6626000686d5cce9、AGENTS 3a578310a7f6fc07cdf5ee6b47908510b52784bb、03ロードマップ bde402a241678a071fc9dbc51d29de7c7e3f1df1、評価契約 e7144fcb81c8cc4672db199cb796cf0c71519d41、追加要求 9fafbba3d35140696a1089c922fa82e6d93fbd5d、main guard ef7971c5aba6deba00c2a7e37e0a03fa43fadb5c、evidence 4fb50c07b2d0d3ab405a1458f779660d2a963cf8 を既読版と照合。枝guard 936c3c92067155a6b2f197ea1c09a9a65b281914、保護対象7blob一致。
- 入力 work/ddr 22958b4e5960e1799c7cfecf3dcaed0454c08f49。session f558900ac0f383e84166cf79f156382424dc3e76、runtime 0dd1d45ba40357de5909b5845dab3338585c72f5、avatar-state 7f17de1849957986bdb1e9015306d8d29a48ff77 をGitHub取得しローカル復元、git hash-object 3/3一致。
## 実操作・出力
- Bの独立期待列生成式をブラウザ検査に移し、入力前の譜面/GOOD窓から理想時刻の全期待イベント列を生成。実AudioContextから読み取った時刻を各バッチ中だけ固定し、同じサンプル時刻に到来した予定イベントを既存仕様のMISS優先順にまとめる。合成DOMキー入力、実AudioBufferSource、尺一致の無音バッファ（元音源内容は再検査しない）。runtime出力から期待値を逆算しない。既存ソース変更なし。
- [新規試験](https://github.com/wakazo1985/dance/blob/6f8c643f38bf4f889801036bb9e97d084eec9638/tests/features/ddr/c-browser-mixed-oracle.py) blob 186ebb71de9059af4293c235486ae7f2e58768ca。
- [実行stdout原本](https://github.com/wakazo1985/dance/blob/6f8c643f38bf4f889801036bb9e97d084eec9638/tests/features/ddr/C-P01-B-01-browser-mixed-oracle-results.json) blob ea56e3b64a3ce1f907e674d8f495868e0905c931。
- 出力work/ddr 6f8c643f38bf4f889801036bb9e97d084eec9638。ローカルgit hash-objectとGitHub再取得2/2一致。新規2ファイル。親SHA一致で保存、既存ファイル変更0。
- 実コマンド python tests/features/ddr/c-browser-mixed-oracle.py。Chromium 144.0.7559.96、Python Playwright。終了0、stderr空。15譜面2196ノーツ（1464成功・732MISS）、2143回のprefix/得点/コンボ/32件窓検査。実サンプル時刻基準15/15 PASS、FAIL0。最大合成入力遅れ19.387755102044935ms（物理入力反応時間ではない）。
## 理想時刻との差異を別判定
- Bの理想時刻イベント順と直接照合：14/15一致、150 BPM最高難易度（song=1,difficulty=4）1件の譜面で不一致。理想最終combo=1、実サンプル期待と実出力はcombo=2、maxCombo=3、score=176000は両方一致。元の合格条件緩和なし。理想列直接比較はFAIL1として保持し、実サンプルの期待値比較PASSと区別する。
- 追加診断：Nodeで固定chart(1,4)とB期待式を評価。HITの直後に20ms未満でMISS期限が来る隣接組28件。末尾例 ID262 HIT 40.7秒、ID261 MISS 40.70000000000001秒、差7.105427357601002e-15秒、続くID263 HIT 40.800000000000004秒。実AudioContextのサンプルが極近接する理想時刻を一括で跨ぐと、既存tickのMISS先行で順序が変わる可能性がある。個別実測の初回差異IDはログに未記録であり、原因確定・製品欠陥解消とはしない。
- 実行環境の操作エラー：最初のシェル呼出に未対応yield_time_msを指定したため Invalid function_name='exec' call、別のストリーミング呼出は StreamingExecNotEnabledContainerError。通常のcontainer execでローカルファイル生成、実行終了まで同一手動応答内で確認し解消。ブラウザ試験自身のstderrは空。ネットワーク制限回避なし。
## Dへの直接引継ぎ（次担当はDのみ）
同一ID P01-B-01 / F-DDR、work/ddr @6f8c643f38bf4f889801036bb9e97d084eec9638。この記録と上記固定コード/実ログを入力とする。次の最小作業は150 BPM最高難易度で、理想イベント順と実サンプル時刻の差異を特定する。独立試験で各バッチの実時刻、予定ID/期限、実イベントID/順序、最初の差分を記録し、既存判定契約の範囲で欠陥か離散時刻差かを判定する。不合格なら許可範囲で修正し同条件再検査する。理想列不一致をPASSにしない。既存合格済みの全45ケースを無意味に反復しない。
追加残件：実キー/タッチ/ゲームパッド、offset変更、実音響、実VRM、32件超未消費、既存製品回帰、独立監査。今回の製品総合UNVERIFIED、自己承認なし。Dは独立検証し次回Aへ渡す。Dタスクの次回19:15枠、有効、C固定成果継承指示を取得確認したが、Dの実際の受領・起動はまだ未確認。別Chatを起動/送信したとは主張しない。GitHub固定記録による引継ぎ。既存本体/保護対象/既存テスト変更なし、追加課金、Codex、有料API、Actions追加起動、main製品統合/公開なし。
