# 修正専用5タスク 共通作業台帳・実行契約
2026-12-15 JST。ユーザー承認の統括1・実行3・独立検証1方式。現行修正00および06〜08に適用。新証拠により必要な旧修正を再開できる。旧ABCD・既存制作16工程も比較・最適化対象とする。既存品質条件・成果を保全し、根拠・権限・回帰検査なしに制作正本を変更しない。検証前に制作実行用タスクを作成しない。
正本：[修正ロードマップ](repair-roadmap.md) / [共有台帳](repair-workboard.json)。旧4経路の固定索引と既存証拠は保存する。修正専用は時刻や前担当の終了を開始条件にせず、台帳の最新SHAと依存関係で実行する。

## モデル・思考量の変更禁止（ユーザー指定）
自動再生タスクの修正は指示・実行処理等の許可範囲に限る。全担当のモデルと思考量は現在の保存値を維持し、変更・初期化・別モデルでの代替・再作成による変更を禁止する。タスク修正前後に実設定を取得して model / reasoning_effort / task_id を照合する。取得不能の場合は未確認とし、変更を伴う操作は実施しない。設定確認不能を理由に、設定変更を必要としない既存の許可済み実務を停止しない。照合不一致は合格とせず具体的差分を記録する。
現行の稼働5件の保存値（2026-12-15 ユーザー自身によるモデル変更後の実取得。AIによる変更は禁止）：
- A: 6b20b6163f78819187693dc87f51bfa6 / model=gpt-6-sol / reasoning_effort=ultra
- B: 6b20be5450f48191b03f2f9ab27ada4a / model=gpt-6-sol / reasoning_effort=ultra
- C: 6b20be71f9a08191a8b77ffe303f1552 / model=gpt-6-sol / reasoning_effort=ultra
- D: 6b20be7dba1881919dae0774fc443287 / model=gpt-6-sol / reasoning_effort=ultra
- E: 6b20be89a97c8191b286f48fde3c31c0 / model=gpt-6-sol / reasoning_effort=ultra

## 自動実行タスクの指示文上限（ユーザー指定）
A・B・C・D・Eの既存5タスクの**指示全文を最大8,000文字**（JavaScript `prompt.length`、UTF-16コード単位で計測）とする。コードブロック、注釈、前置きを含む。Aは各タスクの新規指示を保存する前に長さを検査し、8,000超なら更新せず、必要要件・品質・成果保存・再開点を維持したうえで重複を整理する。修正後は5件すべての実設定を再取得し、文字数・ID・モデル `gpt-6-sol`・思考量 `ultra`・時刻・有効状態・必要な実行分岐を照合。超過・不一致は合格扱いせず、Aが実修正する。本上限は**STEP DRIVE内部の運用制約**であり、ChatGPT側の公表最大文字数ではない。短縮だけを定時実行成功とみなさず、B/C/Dの実操作とEの独立検査を継続する。

## 外部ツール呼び出し17回制御（全担当共通・ユーザー指定）
【17回制御】1回のfunctions.exec内の外部ツール操作は最大17回（並列・再試行・失敗も各1回）。登録コードのmakeToolBudgetを全外部操作に使用する。作業と検査・証拠保存・再取得・CAS登録を合計して事前配分し、証拠保存が必要な処理では原則4回を確保する。大きな対象は保存済みSHAと未処理一覧で区切り、利用可能な次のコード実行で継続する。上限到達時は未実行を成功扱いせず、既存保存を再取得して重複書込を防ぐ。検査・品質条件を省略せず、モデル・思考量は変更しない。
局所試験：17回許可・18回目拒否、並列22要求、失敗回数算入、実行単位の独立性の4/4合格。定時実行結果は別途実証する。

## 実行環境の制限・障害の是正責任（A・ユーザー指定）
- ツール回数、時間、出力・チャット容量、権限、APIレート等の新規制限・実行障害が発生した場合、Aが原因特定、WEB調査、実修正、再検査、各担当への反映を担う。報告・指示の追記だけで終了しない。既存の17回制御を維持し、製品品質・合格条件を省略しない。モデル・思考量の変更、追加費用、権限・サービス制限の回避は禁止。
- 全担当は実エラー、停止箇所、実操作数、run ID（取得不能ならnullと理由）、実保存済み証拠SHA、未処理範囲、再開点を固有証拠へ保存・再取得する。現行共有台帳 repair-workboard.json の runtime_incidents[固有ID] に reporter, task_id, error, stopped_at, evidence_path, evidence_sha, resume, status:"open", owner:"A" を最新SHAのCASで登録する。他担当の項目・claim・dispatch・receiptsは維持。実エラー発生が登録コード外の場合も次の利用可能な操作で同じ経路に記録する。制限への対処が不要な許可済み実作業は停止しない。
- Aは毎回の初回取得で runtime_incidents の未解決項目を確認し、実ログ・証拠を取得して制限と原因を区別し、異なる検索語・情報源で正規の改善方法を調査する。処理の分割、重複削減、保存・再開、必要な指示・実装変更を実施。実設定変更は現行権限がある場合に限り、変更前後のモデル・思考量・IDを照合する。設定API取得不能時は利用可能な正本・処理コードの修正を優先し、未実行の設定変更を成功としない。
- Aは修正の実差分・前後測定・再検査結果・残件を同じ障害項目に追記し、status:"review" でEへ渡す。Eは独立検査を行い、判定証拠のSHAと結果を登録してAに返す。FAILは再開点を保持してopenに戻し、Aが修正を続ける。PASSの固定証拠とAの受領が揃った場合のみclosed。設定保存・局所試験・定時実行は区別する。既存の00および他工程の合格条件は維持する。

## 役割
Aは制限発生時に限らず、修正ロードマップ全体・自動実行・指示・引継ぎ・実装・検査・不合格・停滞・再発の総括修正責任者。毎回既存の実成果・未達・障害・Eの判定を確認し、原因特定、必要な実修正、適切な非競合割当、再検査、成果保存、Eへの独立検証依頼と判定受領まで統括する。A自身も許可範囲で実作業を行い、指示・報告だけで終了しない。B/C/Dの実行責務、Eの独立判定、所有範囲・品質条件・モデル・思考量・17回制御を維持する。
A：統括兼実行。現在の番号内の実作業、未解決対象・依存関係・ファイル所有の決定、証拠照合、工程判定。Aの作業もEが独立検査。B/C/D：同じ権限と責務を持つ実行担当。毎回その時点の割当の実物を取得、修正、実行、検査、保存する。Aは負荷・依存に応じて割当を変更できる。特定文字に技術分野を永久固定しない。E：独立検証・再現・失敗条件の特定・再検査。実際に対象コード/ログを実行・照合し、自己の検証用新規証拠のみ編集する。実装を自分で修正した成果を自己承認しない。A/B/C/Dの結果を独立に判定し、FAILなら元担当の具体的再開点に戻す。


### B/C/Dの実行内容に対するAの直接是正
AはB/C/Dの実行内容・実装・調査・検査・成果を毎回確認し、不適切な方法、誤った成果、停滞、重複、品質不足、指示との不一致を発見した場合、EのFAILを待つことなく必要に応じて直接修正する。B/C/Dへの修正指示だけに限定しない。正しい既存成果は維持し、問題の種類・緊急性・依存関係・負荷から、Aの直接修正、担当内修正、再割当のうち最も有効な方法を選択する。
直接修正時は最新台帳の対象・owner・claim・入力SHA・既存成果を確認し、稼働中の書込と競合させない。対象の書込所有権を必要な範囲だけ最新SHA条件付きでAへ移管し、元担当の実行履歴・証拠・未完了範囲・再開点を保持する。現行担当の書込が終了したことを確認してから着手する。対象の実修正・検査・保存・再取得をA自身が実施し、結果を元担当とEへ共有する。EはAの直接修正も独立検査し、FAILならAが原因に対応する修正を続ける。元担当による実定時実行が必須の合格条件はAの代行で置き換えない。作業順序・品質条件・モデル・思考量・17回制御・追加費用禁止は維持する。


## 最優先の修正00：Aの指示能力・自動実行の成立
00は全工程の最優先。Aは具体的な実行指示を発行・検証し、B/C/Dがその指示で自動実行の実成果を保存するまで改善を継続。Eは独立判定。06の既存台帳・claim・証拠を保持し、00の実証に必要な許可済み作業だけ先行できる。
- Aは各回の最初に00の未達を解消する。過去の失敗・既存証拠を基に、曖昧・重複・矛盾・不要な処理・実行不可能な命令を除去し、実行可能な一件の指示をB/C/Dそれぞれに発行する。指示の必須要素：担当、目的、具体的対象と入力SHA、最初の実操作、許可された書込範囲、合格条件、証拠保存先、失敗時の再開点。各指示は固有名でmainへ保存し、再取得したblob SHAを台帳のinstruction_gate.dispatch[担当]（target、instruction_path、instruction_sha）へ登録する。Aが実際に保存設定へ反映し、指示の内容一致と権限を確認後、instruction_gate.stateをpilotにする。既存の06作業を使う場合は現行owner・write_paths・claimを維持。割当が完了済みの担当には重複しない必要な実証を指示する。
- B/C/Dは00の指示を固定SHAで照合して、定時実行で対象の実操作・検査・成果保存を行い、instruction_gate.receipts[担当]に受領した指示SHA、実run ID（取得不能ならnullと理由）、操作結果、証拠path/blob SHA、残件を記録する。既存06の実作業を利用した場合は通常のclaimとevidenceも保存する。手動代行を定時成功としない。
- Eは指示・実設定・B/C/Dの実定時受領と実成果・独立回帰を照合し、全条件を満たす場合のみinstruction_gate.independentに固定証拠と判定を登録してstateをverifiedにする。FAILなら具体的原因をAに返し、stateをpendingへ戻す。Aは自己承認しない。Aは独立合格証拠を再取得して00行を合格・完了に更新し、06の未完了項目を再開する。既存01〜08を再番号付けしない。
- priority_gate_00は停止報告ではない。Aは上記実指示の発行・設定修正、Eは具体的な独立検査、B/C/Dは既存指示の実行可能性の非競合検査を行う。pilotが存在する場合は指示された一件を実行する。gate_pilot_nonconflictingは明示指示の範囲内で実作業・検査・保存を続ける。00の証拠は08の実定時証拠を兼ねられる条件を満たす場合に限り再利用し、検査を無意味に繰り返さない。既存の品質・保護・費用条件は変更しない。


### 00の実送達・実行・返却（A→BCD→E→A）
- Aは各担当へ対象・実操作・合格条件・証拠保存先・許可範囲・失敗時の再開点を明示した個別指示を発行し、固定SHAをdispatchへ記録する。Aは実際のタスク設定を再取得して役割・指示版・共通チャット・実行可能なツールを照合する。保存設定の確認と定時受領を区別する。
- B/C/Dは指示SHAを実取得して受領し、指示された実作業・検査を行い、固有の成果ファイルを保存・再取得する。各自のreceipts[担当]だけをCAS更新し、instruction_sha、受領結果、実操作、検査結果、証拠path/blob_sha、残件を登録する。実行失敗も具体的エラー付きでEに渡す。定時run IDが取得できない場合はnullとし、Eが実記録から照合する。未受領・受領のみ・報告のみは不合格。
- EはB/C/Dの3件を固定SHAで独立再取得し、実run記録と実成果を照合、必要な再現・回帰試験を行う。各担当について受領・実行・検査・保存・必要条件維持を個別PASS/FAILにする。不足・FAIL時は合格にせず原因と具体的再開点を含む独立判定を固有の証拠ファイルに保存し、再取得SHAをinstruction_gate.independent（reviewer:E、path、blob_sha、result、reviews）にCAS登録してAへ返す。PASSなら全3件PASSを確認してstate=verified、FAILならstate=pendingとする。失敗時も旧dispatch・receipts・判定を証拠として保持する。
- AはEの返却証拠を実取得しSHA・3件の判定・現行指示版を照合する。Aによる受領と是正判断をinstruction_gate.a_receipt（evidence_sha、decision、next、保存証拠path/blob_sha）に記録する。FAILなら原因を是正し対象担当に再発行する。PASSなら00の表を「合格・完了」に更新し、保全した06の残件に戻る。Eの結果をAが受領する前に00を閉じない。Aの自己承認・手動代行・検査の捏造は禁止。

### 00の原因特定・是正・再発防止（必須合格条件）
- AはB/C/Dごとに、実run ID・予定/開始/終了時刻・実行時の指示版・対象SHA・利用可能な権限/ツール・実際の操作証拠を照合する。未起動、指示未受領、受領後の実操作前停止、読取/権限エラー、claim/競合、実作業中断、検査失敗、保存失敗、Eへの送達失敗を区別する。取得不能な生ログを推測で補わない。
- 各失敗について確認済み事実・仮説・未観測事項を分離し、既存証拠とWEB根拠を用い、同一入力・条件で原因候補を比較する。再現または直接証拠で原因を特定し、その原因に対応する実修正を行い、修正前後の結果・固定SHA・残件を保存する。指示文短縮、設定変更、次回起動の成功だけを因果関係の証明としない。失敗経路の無意味な反復を禁止する。
- Eは3担当の実結果に加え、原因・是正・再検査の固定証拠を独立照合し、未特定の原因、未解消の再発、未実施の検査があればFAILをAに返す。Aはその原因に対応して実修正し、再発行・再検査する。環境側のログや権限が不足する場合は具体的な不足・試行済み正規経路・再開点を保存して未合格を維持する。原因が確認できないことを推測による合格で埋めない。
- AはEの原因別判定を受領し、現行指示版と全原因の是正証拠を確認してから00を閉じる。既存のBCD実定時受領・実作業・検査・成果保存・E独立判定・A返却受領は省略しない。


### 00の指示発行の復旧（Aの設定取得404への対策）
Aの定時run 92ac8e93-d8e8-8325-a76e-6a039fc45143 はGitHub正本取得後、設定取得404を報告して指示未発行。指示発行を設定取得の一時的失敗に従属させない。Aは初回のpublishPrepared00で固定指示3件、現行所有・依存・入力SHA、別途実取得済み設定スナップショットを照合し、最新台帳へCASでpilot発行する。これは既存許可範囲の実証着手であり、設定のライブ照合・権限実証・定時受領・E独立検証・原因特定の合格条件は維持する。Eの検査は現行指示SHAと一致するreceiptだけを対象とし、過去の失敗receiptは証拠として保持する。既発行・不一致・失敗の場合は最新契約に従い具体的原因を修正する。Aのこの初回操作は通常beginRepairの前に行う例外とする。固定入力は必要に応じGitHubのblob取得を使い、旧版を現行編集許可と混同しない。
証拠：research/coordination/source-collection/repair-00-A-publish-recovery-36a8b6469974.json (blob 6e556b8db39a18ea5ddbebb429598b785f20ba35)。局所7ケースと実保存証拠は定時成功とは区別する。

## 実操作
- 各回の最初のfunctions.execで実際にmainのAGENTS.md、production-roadmap-16.md、repair-roadmap.md、repair-workboard.jsonをfetch_fileする。00はinstruction_gateで優先制御し、台帳のstageは保全する06以降の番号と一致させる。06/07で定時成否を反復取得しない。旧報告は証拠のみ。現在の割当・最新のコード・エラー・依存成果のSHAを参照。
- 現行台帳の所有と依存に従い実行する。工程番号を増やさない。番号順だけを依存と見なさず、修正ロードマップの批判的検証に従いAが真の依存と不要な待ちを検証する。複数番号の非競合実行に移行する場合は共有台帳・起動コード・競合防止の回帰検査を先に確立する。依存がある場合は依存成果の固定SHA確認後のみ着手。ready/needs_fix→working→review→verified または needs_fix。blockedは実エラーと正規の代替試行を残す。carryover・報告・設定登録のみを実成果としない。
- A/B/C/Dは自身に割り当てられた一件を取得して、編集対象パスの実SHAを固定する。台帳の更新は必ず最新blob SHAを条件にGitHub update_file。変更前に所有・state・依存・claimを再確認。競合409は最新台帳を読み直し、他担当の更新を保持したまま再計算。旧版を強制上書きしない。各itemのwrite_pathsは重複禁止。対象外ファイルの修正が必要ならAが割当を追加または変更する。A自身も同じ制約。
- claimは台帳の更新前SHA＋担当＋attemptで一意に識別。別runがworkingを奪わない。再開は前回runの終了を実際に確認し、Aが台帳を条件付きで解放した場合のみ。時刻・予定時刻だけで完了/放棄と判定しない。早期終了に備え、実行中の成果は固有名の新規証拠として逐次保存し、台帳に固定パス・blob SHAを登録。未完了作業の更新と引継ぎは他担当の完了を待たない。claim後は実作業に進む。長時間停止したclaimはAが実際の過去runと保存結果から解消し、同じ失敗の反復は禁止。
- 編集直前に台帳claim・対象ファイルSHAを再取得。GitHub update_fileには対象実SHAを指定、新規ファイルはcreate_file。変更後の実体、差分、検査コマンド・実出力・実エラーを固有名 research/coordination/reports/07/repair-board-<番号>-<担当>-<claim>-<成果識別>.md または.jsonへ保存して再取得照合。台帳evidenceに path/blob_sha/commit/検査範囲/結果/残件を記録。入力・出力SHA、実行ID（観測できないならnull）、具体再開点も保持。Eはreviewの証拠を独立再取得し実験・試験し、同じclaim/成果SHAに対してのみverifiedまたはneeds_fixへCAS更新する。EのFAILで実装者は原因を修正。未実施はUNVERIFIED。
- Aは全割当のverifiedと元ロードマップ合格条件の双方を実証した後だけ、ロードマップの判定と次番号の台帳を更新する。番号の追加・条件の緩和は禁止。06は起動条件とガードの局所試験、07は実ブラウザのDexie曲Blob/譜面の保存復元・削除・transaction・close/open・例外の実証。07ではB/C/Dの分担を、正規転送・環境確保、既存試験実行、代替手段・失敗解消の実際の依存に従い再割当する。08は実定時runの証拠比較と再発修正、実作業・成果保存・同一残件再開・全4経路送受信・独立検証を維持する。
- 08ではA→B、B→C、C→D、D→Aの実run間の送受信を新規修正用の台帳receiptsに記録（送信者の報告path/blob_sha/実run_id、受信者の実run_id/受信SHA、同一作業参照、実再開証拠）。受信者は送信報告を実際に再取得しSHA一致と実再開を実証する。各自の送信/受信欄だけCAS更新。これは最終検証用の証拠であって、通常の実務着手を直列化しない。旧制作の正式索引は上書きしない。旧runや手動runを定時証拠にしない。Eは4経路と独立試験を照合、Aは全条件を満たして初めて08合格。未達なら該当修正へ戻り実修正して再検証。修正5タスクは修正08の全条件と、制作実行体制の選定・検証・実際の制作実行用タスク構築確認まで完了してから停止する。
- 追加課金、Codex、有料API、Actions追加起動、環境制約の回避、無断の製品本体・公開設定・既存品質条件変更は禁止。06のworkflow修正はロードマップに記載された起動条件と管理ガード整合の範囲だけ。作業時刻は既存設定00/15/30/45/55分を維持するが開始順保証には使用しない。

## 最適化の共通正本
[修正と並行する継続最適化](repair-optimization.md)に従い、WEB調査に基づく制作手順・自動再生・重複指示の実改善と独立検査を行う。共通指示は正本へ集約する。全員が毎回取得し、作業を継続する。


- 起動時のCAS保存直後に古い台帳を返す場合を区別する。旧SHAなら最大2回再取得し、なお旧SHAならclaim_verification_pendingとする。二重claim・未確認の実対象編集は禁止。同じclaimのmain再取得確認後に再開する。no_ready_assignmentとEの初回出力は必要な割当一覧・receipts・対象証拠に絞る。履歴・依存成果・詳細が必要な場合は固定SHAまたは最新mainの台帳実体を取得する。既存の全合格条件・独立検証・権限は維持する。

## 作業対象の境界
最終目的はSTEP DRIVEのゲーム制作に必要な前段階を完成させ、実際に制作を継続できる体制を構築すること。修正01〜08の消化は手段であり、最終目的ではない。
制作実行用のChat数・タスク数・役割・頻度・作業環境・情報共有・引継ぎ・制作ロードマップ・指示・技術選定について、旧ABCDと代替構成（単一実行担当、少人数構成、独立検証付き複数担当等）をWEB根拠・過去ログ・同条件の実行比較で評価し、必要最小限の構成を決定する。現在の修正5タスクも固定前提にしない。検証前に制作実行用タスクを新設・稼働しない。体制、指示、制作手順、権限、共有状態、再開、競合防止、実行環境、費用制約、独立検証、既存成果保全を実証した後、選定構成の制作実行用自動再生タスクを実際に構築し、保存設定・引継ぎ・実作業開始可能性を確認する。作成だけを合格にしない。新設に必要な権限・枠・設定が不足する場合は未完了として具体的な解消を続ける。旧停止タスクの再稼働は最適化の前提とせず、評価対象として扱う。
修正5タスクは現在の作業手段。Aは体制比較・制作ロードマップ/指示の最適化・構築を統括し、B/C/Dは根拠調査と実行比較・実改善、Eは独立検証する。08の条件はすべて満たすまで完了扱いしない。

## 初回操作の登録コード（全5タスク共通）
以下を各担当の beginRepair("A"〜"E") と同一functions.execに連結。仕様確認だけの呼出しは禁止。取得・最新SHA条件付きclaim・実対象取得までを一回で行う。Eは独立検証対象を取得する。no_ready_assignmentはAの割当・依存・実行中断の解消、または非競合の実証作業に使用し、報告だけにしない。

```js
function makeToolBudget(toolset,limit=17){
 let used=0;
 return {get used(){return used;},get remaining(){return limit-used;},async call(name,args){
  if(used>=limit)throw new Error("TOOL_BUDGET_17: checkpoint and resume; no additional call issued");
  used++;
  return await toolset[name](args);
 }};
}
const budget=makeToolBudget(tools,17);

/* repair-runtime-v2: checkpoint real work before returning, without changing acceptance. */
async function saveRuntimeCheckpoint(role,board,f,gate,evidence,slot,get,bp,repo){
 if(budget.remaining<4)throw Error("Insufficient reserved checkpoint operations");
 const path="research/coordination/reports/07/repair-runtime-v2-"+role+"-"+f.sha.slice(0,16)+".json";
 await budget.call("mcp__GitHub__create_file",{repository_full_name:repo,path,branch:"main",content:JSON.stringify(evidence,null,2)+"\n",message:"[skip ci] "+role+" repair runtime checkpoint"});
 const saved=await get(path);
 if(JSON.stringify(JSON.parse(saved.content))!==JSON.stringify(evidence))throw Error("Checkpoint content mismatch");
 if(slot==="D"){
  const prior=gate.receipts.D??null;
  gate.receipts.D={instruction_sha:evidence.instruction_sha,task_id:board.task_ids.D,run_id:null,run_id_reason:"Current execution ID not exposed; E must independently correlate scheduled run",receipt:"RECEIVED_EXECUTED_PARTIAL",operation:"Actual fixed workflow definitions fetched and analyzed",checks:{fixed_inputs_match:true,new_files:evidence.current_batch.length,matching_total:evidence.results.length,expected_total:evidence.total},evidence_path:path,blob_sha:saved.sha,result:"PARTIAL_INPUT_INVENTORY",remaining:evidence.remaining,prior_evidence:prior?{instruction_sha:prior.instruction_sha,path:prior.evidence_path,blob_sha:prior.blob_sha}:null};
 }else gate.e_checkpoint={path,blob_sha:saved.sha,receipt_signature:evidence.receipt_signature,result:"PARTIAL_INDEPENDENT_CHECK",remaining:evidence.remaining};
 await budget.call("mcp__GitHub__update_file",{repository_full_name:repo,path:bp,sha:f.sha,branch:"main",content:JSON.stringify(board,null,2)+"\n",message:"[skip ci] "+role+" registers verified runtime checkpoint"});
 const after=await get(bp),g=JSON.parse(after.content).instruction_gate;
 if((slot==="D"?g.receipts.D?.blob_sha:g.e_checkpoint?.blob_sha)!==saved.sha)throw Error("Checkpoint registration not verified");
 text({state:role==="D"?"actual_inventory_checkpoint":"actual_independent_checkpoint",role,path,blob_sha:saved.sha,board_sha:after.sha,new_files:evidence.current_batch?.length,matching_total:evidence.results?.length,remaining:evidence.remaining,next:"Continue the specific unfinished checks; checkpoint is not PASS."});
}
async function runDInventory(board,f,gate,pilot,instruction,get,bp,repo){
 const i=JSON.parse(instruction.content);
 if(i.role!=="D"||i.task_id!==board.task_ids.D||i.target!==pilot.target||!board.items.some(x=>x.owner==="D"&&x.target===i.target&&["ready","needs_fix","working"].includes(x.state)))throw Error("D ownership mismatch");
 const inventory=await get(i.inputs[0].path),fixedGuard=(await budget.call("mcp__GitHub__fetch_blob",{repository_full_name:repo,blob_sha:i.inputs[1].sha})).result;
 if(inventory.sha!==i.inputs[0].sha||typeof fixedGuard.content!=="string"||!fixedGuard.content.length)throw Error("D fixed input mismatch: request A correction");
 const guard={sha:i.inputs[1].sha,content:fixedGuard.content}; // immutable historical baseline; B may change main, no edit permission inferred
 const entries=JSON.parse(inventory.content).entries;
 if(!Array.isArray(entries)||entries.length!==100||new Set(entries.map(e=>e.path)).size!==100)throw Error("Unexpected inventory shape");
 const prior=gate.receipts.D,existing=new Map();
 if(prior?.evidence_path&&prior.blob_sha){
  const p=await get(prior.evidence_path);
  if(p.sha!==prior.blob_sha)throw Error("D prior evidence SHA mismatch");
  const prev=JSON.parse(p.content);
  for(const x of prev.results??[]){const e=entries.find(e=>e.path===x.path);if(e&&x.match===true&&x.actual===e.sha)existing.set(x.path,x);}
 }
 const remainingBefore=entries.filter(e=>!existing.has(e.path));
 const current_batch=[],errors=[];
 for(const e of remainingBefore.slice(0,Math.max(0,budget.remaining-4))){
  try{
   const src=await get(e.path);
   if(src.sha!==e.sha){errors.push({path:e.path,expected:e.sha,actual:src.sha,error:"SHA mismatch"});continue;}
   const lines=src.content.split("\n");
   const item={path:e.path,expected:e.sha,actual:src.sha,match:true,trigger:lines.slice(0,25),references:lines.flatMap((s,n)=>/workflow_call|workflow_dispatch|workflow_run|stage-guard|uses:|paths:|paths-ignore:/.test(s)?[{line:n+1,s}]:[])};
   existing.set(e.path,item);current_batch.push(item);
  }catch(err){errors.push({path:e.path,error:String(err)});}
 }
 if(!current_batch.length&&!errors.length){text({state:"D_inventory_inputs_complete",count:existing.size,next:"Build dependency graph, validate before/after triggers and save assigned deliverable; not PASS."});return;}
 const evidence={role:"D",board_sha:f.sha,instruction_sha:instruction.sha,inventory_sha:inventory.sha,guard_sha:guard.sha,total:entries.length,results:[...existing.values()],current_batch,errors,remaining:entries.filter(e=>!existing.has(e.path)).map(e=>e.path),result:"PARTIAL_INPUT_INVENTORY",run_id:null,run_id_reason:"Current run identity unavailable; E must correlate. Prior preflight reused as historical input evidence only."};
 await saveRuntimeCheckpoint("D",board,f,gate,evidence,"D",get,bp,repo);
}
async function runECheckpoint(board,f,gate,get,bp,repo){
 const sig=JSON.stringify(["B","C","D"].map(role=>[role,gate.dispatch?.[role]?.instruction_sha??null,gate.receipts?.[role]?.blob_sha??null]));
 if(gate.e_checkpoint?.receipt_signature===sig){
  const p=await get(gate.e_checkpoint.path);
  if(p.sha!==gate.e_checkpoint.blob_sha)throw Error("E prior checkpoint mismatch");
  const runs={};
  for(const role of ["B","C","D"]){
   try{const a=await budget.call("mcp__Automations__peek",{jawbone_id:board.task_ids[role],include_recent_runs:true});const t=a.automations?.[0];runs[role]={status:a.status??null,model:t?.model,reasoning_effort:t?.reasoning_effort,run:t?.run_details?.last_run,latest_result:t?.run_details?.latest_result};}catch(err){runs[role]={error:String(err)};}
  }
  text({state:"E_continue_independent_regression",checkpoint:JSON.parse(p.content),runs,next:"Correlate run IDs and fixed evidence; execute independent regression, then save verdict and CAS independent. Do not repeat receipt audit or report PASS from this checkpoint."});return;
 }
 const checks={};
 for(const role of ["B","C","D"]){
  const d=gate.dispatch?.[role],r=gate.receipts?.[role];let i=null,p=null,errors=[];
  try{if(d?.instruction_path)i=await get(d.instruction_path);}catch(err){errors.push(String(err))}
  try{if(r?.evidence_path)p=await get(r.evidence_path);}catch(err){errors.push(String(err))}
  checks[role]={instruction_sha:i?.sha??null,instruction_match:!!i&&i.sha===d?.instruction_sha,receipt_match:!!r&&r.instruction_sha===d?.instruction_sha,evidence_sha:p?.sha??null,evidence_match:!!p&&p.sha===r?.blob_sha,errors};
 }
 const evidence={role:"E",board_sha:f.sha,receipt_signature:sig,checks,result:"PARTIAL_INDEPENDENT_CHECK",remaining:"Actual scheduled run provenance, independent regression and final A return. No PASS inferred."};
 await saveRuntimeCheckpoint("E",board,f,gate,evidence,"E",get,bp,repo);
}

async function beginRepair(role){
  const repo="wakazo1985/dance",root="research/coordination/",bp=root+"repair-workboard.json",get=async path=>(await budget.call("mcp__GitHub__fetch_file",{repository_full_name:repo,path,ref:"main"})).result;
  const [ag,prod,road,rules,first,opt]=await Promise.all([get("AGENTS.md"),get(root+"production-roadmap-16.md"),get(root+"repair-roadmap.md"),get(root+"repair-workboard.md"),get(bp),get(root+"repair-optimization.md")]);
  text({execution_contract:rules.content.split("## 初回操作の登録コード")[0],optimization:opt.content,optimization_sha:opt.sha});
  text({runtime_incidents:Object.entries(JSON.parse(first.content).runtime_incidents||{}).filter(([,x])=>x.status!=="closed").map(([id,x])=>({id,...x})),runtime_incident_owner:"A"});
  const rows=road.content.split("\n").filter(l=>/^\|0[1-8]\|/.test(l));
  const row=rows.find(l=>{const s=l.split("|")[5]||"";return !/^(完了|局所修正・試験完了|合格・完了)/.test(s)});
  const stage=row?.split("|")[1]||"complete";
  const row00=road.content.split("\n").find(l=>l.startsWith("|00|"));
  if(stage==="complete"&&!row00){text({state:"all_complete",role,roadmap_sha:road.sha});return}
  let f=first;
  for(let attempt=0;attempt<3;attempt++){
    const board=JSON.parse(f.content);
    const gate=board.instruction_gate,gateOpen=!!row00&&!/^合格・完了/.test(row00.split("|")[5]||"");
    const gatePending=!!row00&&(gate?.state!=="verified"||!gate?.independent);
    const pilot=gate?.state==="pilot"&&["B","C","D"].includes(role)?gate.dispatch?.[role]:null;
    if(gateOpen&&!gatePending){
      text({state:role==="A"?"close_gate_00":"gate_await_A_receipt",role,stage:"00",underlying_stage:board.stage,board_sha:f.sha,gate,roadmap_row:row00});return;
    }
    if(gatePending&&role==="E"&&Object.keys(gate?.dispatch??{}).length){await runECheckpoint(board,f,gate,get,bp,repo);return;}
    if(gatePending&&(!pilot||!pilot.target||!pilot.instruction_path||!pilot.instruction_sha)){
      text({state:"priority_gate_00",role,stage:"00",underlying_stage:board.stage,board_sha:f.sha,gate:gate||null,items:board.items.map(({target,owner,state,claim})=>({target,owner,state,claim})),roadmap_row:row00});return;
    }
    if(row00&&!gateOpen&&(!gate?.a_receipt||gate?.state!=="verified"||gate?.independent?.result!=="PASS"||gate.a_receipt.evidence_sha!==gate.independent.blob_sha||gate.a_receipt.decision!=="PASS")){
      text({state:"gate_closure_inconsistent",role,stage:"00",gate,board_sha:f.sha,next:"A must restore valid E-to-A receipt and gate state"});return;
    }
    if(stage==="complete"){text({state:"all_complete",role,roadmap_sha:road.sha});return}
    if(board.scope!=="repair-only"||board.stage!==stage){text({state:"board_stage_mismatch",role,stage,board_stage:board.stage,roadmap_sha:road.sha,board_sha:f.sha});return}
    if(!board.task_ids[role])throw Error("unknown role");
    const items=board.items,used=new Set();
    for(const x of items)for(const p of x.write_paths){if(used.has(p))throw Error("overlapping write ownership "+p);used.add(p)}
    if(role==="E"){
      const x=items.find(x=>x.state==="review"&&x.owner!=="E");
      text({state:x?"independent_review":"independent_evidence_work",role,stage,board_sha:f.sha,item:x||null,items:items.map(({target,owner,state,claim})=>({target,owner,state,claim})),receipts:board.receipts,roadmap_row:row,rules_sha:rules.sha});return;
    }
    if(gatePending){
      const instruction=await get(pilot.instruction_path);
      if(instruction.sha!==pilot.instruction_sha){text({state:"gate_instruction_mismatch",role,stage:"00",path:pilot.instruction_path,expected:pilot.instruction_sha,actual:instruction.sha});return}
      text({state:"gate_pilot_instruction",role,stage:"00",instruction_path:pilot.instruction_path,instruction_sha:instruction.sha,instruction:instruction.content});
      if(role==="D"){await runDInventory(board,f,gate,pilot,instruction,get,bp,repo);return;}
      if(role==="C"&&gate.receipts?.C?.instruction_sha===instruction.sha&&gate.receipts.C.result==="PASS_INPUT_INVENTORY"){
        const saved=await get(gate.receipts.C.evidence_path);
        if(saved.sha!==gate.receipts.C.blob_sha)throw Error("C saved evidence mismatch");
        text({state:"C_existing_evidence_verified",role,blob_sha:saved.sha,next:"Do not repeat completed inventory. Address specific E findings or other authorized nonconflicting work; not overall PASS."});return;
      }
      const resumed=items.find(x=>x.owner===role&&x.target===pilot.target&&x.state==="working"&&x.claim&&x.dependencies.every(k=>items.some(y=>y.target===k&&y.state==="verified")));
      if(resumed){
        const sources=await Promise.all(resumed.write_paths.map(async path=>{const z=await get(path);return {path,sha:z.sha,content:z.content}}));
        text({state:"resumed_claim",role,stage,claim:resumed.claim,board_sha:f.sha,item:resumed,sources,next:"Use existing claim. Perform actual authorized edit and local tests; save evidence, no duplicate claim."});return;
      }
      if(!items.some(x=>x.owner===role&&x.target===pilot.target&&["ready","needs_fix"].includes(x.state))){
        text({state:"gate_pilot_nonconflicting",role,stage:"00",gate:gate,board_sha:f.sha,next:"Execute only the A-authorized nonconflicting pilot instruction and save real evidence; do not change existing assigned files."});return;
      }
    }
    const x=items.find(x=>x.owner===role&&(!gatePending||x.target===pilot.target)&&["ready","needs_fix"].includes(x.state)&&x.dependencies.every(k=>items.some(y=>y.target===k&&y.state==="verified")));
    if(!x){text({state:"no_ready_assignment",role,stage,board_sha:f.sha,items:items.map(({target,owner,state,claim,dependencies})=>({target,owner,state,claim,dependencies})),receipts:board.receipts,roadmap_row:row,rules_sha:rules.sha});return}
    x.attempt=(x.attempt||0)+1;x.claim=role+"-"+f.sha.slice(0,16)+"-"+x.attempt;x.state="working";x.independent=null;
    const content=JSON.stringify(board,null,2)+"\n";
    try{await budget.call("mcp__GitHub__update_file",{repository_full_name:repo,path:bp,sha:f.sha,branch:"main",content,message:"[skip ci] Claim repair "+stage+" "+role+" "+x.claim})}
    catch(e){const newer=await get(bp);if(newer.sha===f.sha){text({state:"claim_error",role,error:String(e),board_sha:f.sha});return}f=newer;continue}
    let v=await get(bp);
    // A successful write can be followed by a stale read. Never write twice on that basis.
    for(let retry=0;v.sha===f.sha&&retry<2;retry++)v=await get(bp);
    if(v.sha===f.sha){text({state:"claim_verification_pending",role,stage,claim:x.claim,board_sha:v.sha,next:"Re-read main and verify this claim before editing; do not claim again."});return}
    const saved=JSON.parse(v.content).items.find(y=>y.target===x.target);
    if(saved?.claim!==x.claim||saved.state!=="working"||saved.owner!==role){text({state:"claim_lost",role,board_sha:v.sha});return}
    const sources=await Promise.all(x.write_paths.map(async path=>{try{const z=await get(path);return {path,sha:z.sha,content:z.content}}catch(e){return {path,error:String(e)}}}));
    text({state:"claimed",role,stage,claim:x.claim,board_sha:v.sha,authority:{agents:ag.sha,production:prod.sha,roadmap:road.sha,rules:rules.sha},item:saved,sources,roadmap_row:row});return;
  }
  text({state:"claim_conflict",role,stage,reason:"fresh board changed three times; re-read and resolve without stale overwrite"});
}
```

局所検査（V8、実台帳・正本を入力、書込はメモリ代替）：{"initialStage":true,"conflictPreserved":true,"oneClaimPerRole":true,"sameRoleOverlapRejected":true,"independentNoWrite":true,"distinctClaims":true,"dependencyBlocks":true,"overlapRejected":true}。実定時動作・GitHubの実CAS競合試験は未確認。

追加局所試験（最適化正本の取得・実行契約の出力・従来claim/工程維持、メモリ代替）：{"optimizationRead":true,"actualRulesReturned":true,"actualOptimizationReturned":true,"claimPreserved":true,"stagePreserved":true}。

2026-12-15 A起動処理改善の局所試験：[10ケースの比較証拠](source-collection/repair-optimization-06-A-bootstrap-84a9e25c1812.json) (blob 39e8f4dd22bb91592664204a20bf361b429329d5)。旧SHA読取誤判定・競合・依存・所有・Eの非書込を試験。Eの独立検査と定時実行は未検証。

修正00の閉ループ局所試験11/11（メモリ代替・定時未検証）：[証拠](source-collection/repair-optimization-00-A-closed-loop-84a9e25c1812.json) blob 267dc0e7ed5fb13155e6629030ccaccac71ac9e3。


## 修正00の実行再開補助コード（A、repair-runtime-v2）
EのFAIL受領・実設定照合・再発行の実操作。既存の初回未発行処理を維持し、既発行のpending時のみ呼び出す。B/C/D/Eの独立合格条件・所有権・モデル・思考量・費用条件を変更しない。Dの部分調査・Eの部分照合は合格ではない。保存済み証拠から実作業を続ける。

```js
/* repair-runtime-v2: A consumes E FAIL, checks actual saved configuration and uses live checks when accessible. */
async function recoverPublished00(b,g,f,get,repo,bp){
 if(g.state!=="pending"||g.independent?.result!=="FAIL"||Object.keys(g.dispatch??{}).length!==3)return false;
 const independent=await get(g.independent.path);
 if(independent.sha!==g.independent.blob_sha||JSON.parse(independent.content).result!=="FAIL")throw Error("E failure evidence mismatch");
 const {path:snapshotPath,sha:snapshotSha}=g.dispatch_authority?.settings_snapshot??{};
 if(!snapshotPath||!snapshotSha)throw Error("Current settings authority unavailable; do not restore obsolete snapshot");
 const ss=await get(snapshotPath);
 if(ss.sha!==snapshotSha)throw Error("Verified settings snapshot mismatch");
 const snapshot=JSON.parse(ss.content),checks={},errors=[],mismatches=[];
 if(snapshot.manifest_sha!==g.dispatch_authority.manifest_sha||JSON.stringify(snapshot.dispatch)!==JSON.stringify(g.dispatch))throw Error("Current snapshot/dispatch authority mismatch");
 for(const role of ["B","C","D"]){
  const d=g.dispatch[role],v=await get(d.instruction_path),i=JSON.parse(v.content),t=snapshot.tasks?.[role];
  if(v.sha!==d.instruction_sha||i.role!==role||i.task_id!==b.task_ids[role]||i.target!==d.target)throw Error("A instruction mismatch "+role);
  if(i.write_paths.length&&!b.items.some(x=>x.owner===role&&x.target===i.target&&["ready","needs_fix","working"].includes(x.state)&&i.write_paths.every(p=>x.write_paths.includes(p))&&x.dependencies.every(k=>b.items.some(y=>y.target===k&&y.state==="verified"))))throw Error("A ownership mismatch "+role);
  if(!snapshot.results?.find(x=>x.role===role&&x.pass&&x.nonprompt_unchanged&&x.exact_prompt_match)||!t||t.id!==i.task_id||!t.is_enabled||t.model!=="gpt-6-sol"||t.reasoning_effort!=="ultra"||!(role==="D"?(t.prompt.includes("repair-runtime-v2")&&t.prompt.includes('await beginRepair("D");')):(t.prompt.includes("await main();")&&t.prompt.includes("async function run"+(role==="B"?"BDirectVerification":"CTriggerVerification")+"("))))throw Error("Saved corrected configuration mismatch "+role);
  checks[role]={instruction_sha:v.sha,task_id:t.id,model:t.model,reasoning_effort:t.reasoning_effort,corrected_bootstrap:true,settings_source:"actual saved before/after interactive verification",live_check:"not attempted in this block"};
 }
 // Prioritize the two incomplete execution roles, reserve four operations for evidence/readback/CAS/readback.
 // C uses the fixed actual settings snapshot here; E must independently verify all live settings before PASS.
 for(const role of ["B","D"]){
  if(budget.remaining<=4)break;
  try{
   const response=await budget.call("mcp__Automations__peek",{jawbone_id:b.task_ids[role]});
   const t=response.automations?.find(x=>x.id===b.task_ids[role]),saved=snapshot.tasks[role];
   if(!t){errors.push({role,error:String(response.status??"no task")+" "+String(response.message??"")});checks[role].live_check="unavailable";continue;}
   if(!t.is_enabled||t.model!==saved.model||t.reasoning_effort!==saved.reasoning_effort||t.prompt!==saved.prompt||t.schedule!==saved.schedule){mismatches.push({role,error:"Actual live settings differ from fixed verified snapshot"});checks[role].live_check="mismatch";continue;}
   checks[role].live_check="matched";
  }catch(err){errors.push({role,error:String(err)});checks[role].live_check="unavailable";}
 }
 if(budget.remaining<4)throw Error("A checkpoint reserve missing");
 const reopen=mismatches.length===0;
 const evidence={role:"A",board_sha:f.sha,evidence_sha:independent.sha,decision:"FAIL",snapshot_path:snapshotPath,snapshot_sha:ss.sha,checks,errors,mismatches,run_id:null,run_id_reason:"Current invocation ID not exposed; E must independently correlate scheduled run",correction:reopen?"Existing fixed instructions provisionally reopened using verified saved configuration; live unavailable/unattempted is not live PASS. Historical E FAIL and receipts retained.":"Do not reopen: actual live setting mismatch; A must reconcile without changing model or effort.",remaining:"Actual scheduled B/C/D execution, independent live settings verification of all roles, E independent regression, A final receipt"};
 const path="research/coordination/reports/07/repair-runtime-v2-A-recovery-"+f.sha.slice(0,16)+".json";
 await budget.call("mcp__GitHub__create_file",{repository_full_name:repo,path,branch:"main",content:JSON.stringify(evidence,null,2)+"\n",message:"[skip ci] A receives E FAIL and records settings recovery evidence"});
 const saved=await get(path);
 if(JSON.stringify(JSON.parse(saved.content))!==JSON.stringify(evidence))throw Error("A evidence readback mismatch");
 g.a_receipt={evidence_sha:independent.sha,decision:"FAIL",next:evidence.remaining,path,blob_sha:saved.sha};
 if(errors.length||mismatches.length){
  b.runtime_incidents=b.runtime_incidents??{};
  for(const incident of [...errors,...mismatches]){const key="A-settings-"+incident.role+"-"+f.sha.slice(0,12);b.runtime_incidents[key]={reporter:"A",task_id:b.task_ids.A,error:incident.error,stopped_at:"live settings check for "+incident.role,run_id:null,external_tool_calls_at_evidence:budget.used,evidence_path:path,evidence_sha:saved.sha,resume:"E independently verify live settings; A reconcile actual settings retrieval error or mismatch",status:"open",owner:"A"};}
 }
 if(reopen){g.state="pilot";g.next="B/C/D: resume current fixed instructions; E: verify all live settings and independent execution. Prior FAIL retained.";}
 await budget.call("mcp__GitHub__update_file",{repository_full_name:repo,path:bp,sha:f.sha,branch:"main",content:JSON.stringify(b,null,2)+"\n",message:"[skip ci] A records repair instruction recovery decision"});
 const z=await get(bp),g2=JSON.parse(z.content).instruction_gate;
 if(g2.state!==(reopen?"pilot":"pending")||g2.a_receipt?.blob_sha!==saved.sha||g2.independent?.blob_sha!==independent.sha)throw Error("A recovery readback mismatch");
 text({state:reopen?"A_reissued_after_E_FAIL":"A_live_setting_mismatch",path,blob_sha:saved.sha,board_sha:z.sha,result:"NOT_PASSED",checks,errors,mismatches,remaining:evidence.remaining});return true;
}
```
