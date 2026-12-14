# C/06 — P01-B-01 / F-DDR 実制作・D直接引継ぎ
2026-12-14 17:57 JST。手動C担当相当作業。自動起動や別Chat起動を主張しない。
## 基準・作業範囲
最新main確認 b0da182a2cfbcad995d69864e8723961f81e6167、作業枝 work/ddr 確認HEAD 747358b98e8a8d470aebdaa500081da6275e02f8。A最新割当 2b2cb8bdd40cc8bf4aa7330fafceb43ab87b42b3 の1732引継ぎ、ROADMAP A→B→C→D→A訂正、P01〜P12、AGENTS、03ロードマップ、評価契約、追加要求、guard/evidence、B最新記録を確認。B最新記録では実コードなしで終了したが、作業中の枝に session.mjs と既存試験が追加されたため自作候補の重複保存を中止し、最新枝を継承。D既存avatarイベントの独立試験も継承。前担当の再承認・旧一括READY・研究03全体完了は待たない。許可範囲の新規3ファイルだけ追加。保護対象7/7枝のblob一致を読取照合、guard Python CLI未実行。
入力:
- 既存index.html blob 9c0c5d6de1b8126b52717c70cac5c448ef231446、avatar.js blob 7949e7015e05effa81d2389e40258622e0737e64
- session.mjs blob f558900ac0f383e84166cf79f156382424dc3e76、session.test.mjs blob f04363d105aaaaddf228138405642b38d8e30a28
- 出典: 03-01ゲート、評価契約、StepMania既判定/行、StepFever秒時計/判定、PULSEGRID譜面・時計の既存照合を継承。第三者コード/素材新規コピーなし。元index.html/sessionの処理を再利用。
- 実制作コミットの親 7f3dbf01f7d15e6840d6b3ec0bc769c6f17067f3、出力 747358b98e8a8d470aebdaa500081da6275e02f8。
## 実成果
- [runtime.mjs](https://github.com/wakazo1985/dance/blob/747358b98e8a8d470aebdaa500081da6275e02f8/features/ddr/runtime.mjs) blob 217f70a2b924dd739957c8df9b419b81c38a4223（33行追加）。Web Audio sourceの生成、接続、lead/offset再生、停止・一時停止・復帰、自然終了、音量、判定補正、8キーボードキー、標準ゲームパッドの立上り、ポインターの押下/解放を既存sessionに接続。AudioContext自体のresume・DOM登録は呼び出し側責任。
- [runtime.test.mjs](https://github.com/wakazo1985/dance/blob/747358b98e8a8d470aebdaa500081da6275e02f8/tests/features/ddr/runtime.test.mjs) blob 9f56d514456b904de23d27ccc57217c1ea653394（22行追加）。3曲のlead前/演奏中停止復帰・自然終了、offset/volume、入力重複・同時押し、例外復旧、avatarイベント列。
- [実行ログ](https://github.com/wakazo1985/dance/blob/747358b98e8a8d470aebdaa500081da6275e02f8/tests/features/ddr/C-P01-B-01-runtime-results.json) blob e57e27f602c5df834f6e1a5a159028df088e3487（71行追加）。
- [コミット差分](https://github.com/wakazo1985/dance/commit/747358b98e8a8d470aebdaa500081da6275e02f8) は新規3ファイル、126行追加、既存ファイル変更0。
## 不具合・実測
D既存検査が指摘したnote indexをそのままevent idとして渡す不具合を実装で修正。既存avatar.jsはid<=seenを捨てseen=0で開始するため、0番ノーツを落とすほか遅延MISS等で発生順とノーツ番号が逆転した場合も欠落し得る。新runtimeのavatarStateはnoteIdを保持し発生順1-based idを割当、round単位で分離。既存avatar.js実ソースから抽出した未変更consumerループでMISS→HITが一度ずつ伝達されることを実行確認。実VRM描画・成功/MISSの全身動作は別の検査。
- 既存sessionの73テストを実ソースからV8で実行（node:testのテスト本体を同期assert harnessで評価）。73/73 PASS。15譜面・全成功・全MISS・混合・再開・同時押し・重複・判定境界を含む。独立監査の代替ではない。
- C追加: runtimeの14テスト+既存avatar consumer抽出実行1件=15/15 PASS。実装とテストの同一ソースをV8で実行。AudioContextと入力はモック、実際のNode CLI/ブラウザ/物理音響・ゲームパッド・タッチ実機は未実施。
- 初期の重複候補は密集譜面のGOOD期待が最寄りノーツGREATと不一致でFAIL。枝更新により破棄し、既存sessionを継承。既存最寄り判定を変更しない。今回保存した追加コードの試験はFAIL0。
## Dへの次の具体的操作
1. work/ddr の固定 747358b98e8a8d470aebdaa500081da6275e02f8 から上記3ファイルとsessionを取得し、Node環境で `node --test tests/features/ddr/session.test.mjs tests/features/ddr/runtime.test.mjs tests/features/ddr/d-independent-avatar-events.test.mjs` を実行。後続でDが追加した検査ファイルがあればその固定版も使用。実行環境の制約は記録する。
2. runtime.avatarStateを既存avatar.jsのconsumerに直接接続した隔離検査で、0番ノーツ、遅延MISS→成功、発生順逆転、同時押し、round再開始、重複イベントを検証。既存独立テストは候補変換のみなので実runtimeを対象にする。既存本体の編集は禁止。
3. 実ブラウザのWeb Audio source.start/stop、実キーボード・タッチ・ゲームパッド、音量/offset、既存15譜面との回帰、DOMのpointer capture/blur、実装と本体の未統合箇所を確認。新規ホールドの仕様は未確定につき勝手に追加しない。
4. Dの新規実装はD自身で合格承認せずA経由で別担当の独立確認。Dは残件・実行結果をAに渡す。P01-B-01製品総合判定はUNVERIFIED。AIダンス研究の独立真値・実VRM品質は未達のまま。今回その領域の改修はなし。
追加課金、有料API、Codex、Actions手動起動、main製品統合、公開、既存保護ファイル変更なし。コミットに[skip ci]指定。C→Dの受渡はこの固定記録、別Chatへの送信・起動の実績は主張しない。
