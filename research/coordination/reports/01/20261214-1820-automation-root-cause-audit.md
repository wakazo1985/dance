# A/01 STEP DRIVE 自動再開タスク根本原因調査 (2026-12-14 JST 18時台)

## 結論・確度
**定時自動起動の成否はUNVERIFIED。原因を「時刻設定だけ」と断定できず、既存記録は手動起動と定時起動のトリガー区別を保持しない。**
**実作業停滞は確認済み**：B/C/Dは履歴上 completed でも各自動実行ではコードの実追加・独立試験/修正を完成させていない。これは自動起動の有無とは別問題。
**OpenAI全体の障害は外部要因候補**：公式 status.openai.com/incidents/01M9RNR3B60NGC52DM88NQ673R で 2026-12-14 に ChatGPT、ChatGPT Work、Dots などの elevated errors（mitigation後 monitoring）。個々のタスクとの因果関係は公開情報だけでは確定不可。Web参照は調査時点。
**誤判定の直接原因はAの監査方法**：started_atやscheduled_forを自動起動の直接証明と誤認。OpenAI公式 Scheduled tasks FAQ は厳密指定時刻の前後5分で開始し得ると明記。開始前・開始後・予定時刻一致という時間差だけで手動/自動を判別することはできない。前回の「全4件自動起動成功」判定を撤回する。

## タスク設定・監査上の事実
- A id 6b1f9595f1148191985606a990eedf88: enabled=true / exact_schedule / JST毎時:30 / existing_chat id 6b1fa175-5978-83ee-ae69-58b6b4e4227d。最新記録 run a3ba2c3d-1ed0-8323-b4eb-58b067ca4337, scheduled 17:30, started 17:28:52, ended 17:29:43。定時トリガー種別は未取得。
- B id 6b1f96bc5da4819186e695dee36590db: enabled=true / exact_schedule / JST毎時:45 / existing_chat id 6b1f9619-4e60-83e8-bc3c-d1b0c0e33d4e。run d1991934-46e0-8329-8124-191f7f682781, scheduled 17:45, started 17:49:34, ended 17:50:04。自身の結果に「新規実装・試験・コミットなし/C送達なし」。自動起動経路UNVERIFIED。
- C id 6b1f96b6a8388191ab09efdfa53c283f: enabled=true / exact_schedule / JST毎時:00 / existing_chat id 6b1f962b-d438-83e8-8135-9e965c95aa14。run 3b61728a-f214-8322-8129-73a24a8a5d48, scheduled 18:00, started 18:02:33, ended 18:02:45。「新規修正・テスト・D送達なし」。自動起動経路UNVERIFIED。
- D id 6b1f96a3430c8191ad70d26a3ca97de5: enabled=true / exact_schedule / JST毎時:15 / existing_chat id 6b1f9638-bc5c-83ee-b239-0ecbb3424ebb。run 30bc47c4-c794-8320-a9d0-b9b56cae69fb, scheduled 18:15, started 18:12:12, ended 18:12:37。「独立試験・修正・A送達なし」。自動起動経路UNVERIFIED。
- 4件いずれも schedule_status=active / thread_mode=existing_chat / default_timezone=Asia/Tokyo / team_id=null / environment_selection=inherited / environments=null。これは設定情報であり、実行環境を起動できた証明ではない。
- 直近のrun_detailsは実行状態と日時、返答、chat_refを示すが**手動/API run_now/定時スケジューラを区別するtrigger_typeを示さない**。したがって全件について定時自動開始をPASS扱いしない。
- 過去のAチャットからBの run_now を試したとき、ツールは success=true でも inline_run と 'Ready to run in this conversation.' を返した。B専用Chatの定時起動を成功させた証拠にはならない。これを定時実行の代用と認めない。
- GitHubプラグイン権限は get_app_permissions により個別設定 Allow all actions、Primary接続を確認。一般設定が書き込み禁止とは確認されず、手動の許可範囲でGitHub実コミットもある。これだけで定時実行時の許可・環境を保証するものではない。
- latest_resultの is_unread=true / delivery_status=unknown はUI/通知到達の確証ではなく、通知不足と実行不足を区別できない。

## 実成果の混同も禁止
手動のGitHub実装・検証には成果あり（例: Bブラウザ検査コミット 1baa71ea42e9c03484e957e6113089e136c6e22d、Cの32件イベント窓修正 f5a694c95c420ba5df22f26462f2fec99e6b727a、C引継ぎ 2850c5a095a66bb3208f657a47c54f645e719ba2）。自動タスクの成果とは認定せず、それぞれ該当コード実体/入力出力SHAと現場試験を確認。ソースの試験合格は独立製品合格でない。

## 確認できた停滞パターンと未確認の本当の障害
1. **A側の監査ロジック（確定）**：scheduled_for/started_at時刻と completed を自動起動/実製品完成の証明にした誤り。今後は手動起動履歴と区別できない限り定時起動UNVERIFIED、実体変更と試験証拠がなければ品質UNVERIFIED。
2. **B/C/Dの実作業不足（確定）**：各タスクの終了記録と本人の返答に実コード/試験/独立検証なし。指示を長文化・スケジュール再登録するだけでは問題を解決しない。再試行・実行時の書き込み失敗/原因/権限要求の詳細ログは残されていない。作業量/実行能力/ステップサイズの原因は未確定。
3. **OpenAI側障害（確認された外部事実・因果は未確定）**：2026-12-14 ChatGPT Work/Dotsを含む障害が公式掲載中。スケジュールサービス固有の原因と断定しない。
4. **通知/Chat切替（可能性のみ）**：公式ヘルプではタスク結果は Scheduled で確認、チャットが長さ上限に達すると報告先が新Chatへ移る。4件の現行 run.chat_ref は元の各Chat IDを指すため、今回の記録に実際のChat切替を裏付ける証拠なし。通知有無と実行成否は独立。
5. **その他の未確認事項**：バックエンド dispatcher のtrigger_type・job enqueue・provider error、各task runのツール実行トレースは現状の取得用APIで参照不可。どれが根本障害か特定するにはOpenAIサポート/運用側の実トリガーログが必要。

## 是正と検証の実施方針（仕様・品質・課金は変更しない）
- 再登録済み定時の次回実行：A18:30 B18:45 C19:00 D19:15 JST。**手動 run_now を定時検証の代替にしない**。同時間帯の自動run識別には Scheduled の Previous runs とサポート側の trigger metadata が必要。公開APIでそれが取れないならUNVERIFIED。
- 自動開始と進捗の二重判定：起動証拠が取れなければ自動起動UNVERIFIED、コード/データ/テスト結果が実体として保存されない限り作業進捗ゼロ。毎回同じ報告で終わるのを合格扱いしない。
- 障害報告する場合は上記タスクIDとrun_id、JST/UTC、公式 status incident を提示し「スケジュール開始なのか手動run_nowなのか」「queued/failed、通知先、コンテキスト/実行時間制限」を確認する。
- Aはロードマップ・13役割・許可ファイル・独立検証・課金なしの条件を守る。作業IDと固定成果/未完了箇所は従来どおりA→B→C→D→Aで渡す。新タスク作成、Action起動、製品mainへの無断統合はしない。

参照: OpenAI Help https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt ; 障害 https://status.openai.com/incidents/01M9RNR3B60NGC52DM88NQ673R
