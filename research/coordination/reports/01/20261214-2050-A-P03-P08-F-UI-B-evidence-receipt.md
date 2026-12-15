> 履歴・証拠専用。旧指示本文は削除し、現行指示はmainの制作16工程に従う。削除前の固定版：https://github.com/wakazo1985/dance/blob/efd477f3c7eb26a52b2f10ea75d94c3d24699cbe/research/coordination/reports/01/20261214-2050-A-P03-P08-F-UI-B-evidence-receipt.md （blob f1926f63ab182b0c7c588d3a24402ec7946bb909）。

# STEP DRIVE｜A統括の実体照合・停滞是正の証拠（手動）
実施確認時刻: 2026-12-14 20:50 JST。実行種別: 手動（この会話からGitHub APIを使用）。自動定時起動の証明ではない。作業ID: 正式P03→P08 / F-UI / ADD-03。旧P01-B-01〜06を現行IDとして使用しない。

## 実際に取得して照合した入力とSHA
- 調査時のmain HEAD: `07eecd269ae05f9269cb7a230705b2d9d5518c78`。main `ROADMAP.md` blob `b3a1a39d59cd57e4d52e907b6626000686d5cce9`、`AGENTS.md` `3a578310a7f6fc07cdf5ee6b47908510b52784bb`、`research/03-01-evaluation-contract.md` `e7144fcb81c8cc4672db199cb796cf0c71519d41`、`research/stage-guard.py` `ef7971c5aba6deba00c2a7e37e0a03fa43fadb5c`。
- P01既存要求対照 `research/coordination/reports/01/20261214-P01-roadmap-requirements-crosswalk-recovery.md` blob `ec5cb61489617e7c8ac267616d6d7c44effab570`、追加要求 `research/coordination/additional-requirements.md` blob `9fafbba3d35140696a1089c922fa82e6d93fbd5d`。内容再発行なし。
- 保護対象 `main:index.html` blob `9c0c5d6de1b8126b52717c70cac5c448ef231446`、`main:avatar.js` blob `7949e7015e05effa81d2389e40258622e0737e64`。stage-guardのPROTECTED値と一致（取得したファイルblobを照合。guard実行テストは行っていない）。
- 前AのB宛P03/P08割当: `research/coordination/reports/01/20261214-A-roadmap-P08-UI-to-B-handoff.md` blob `a4cc5512a87f0357954d9e9943ccbbd73f2e40d4`。
- 実際のB→C新規固定記録: `research/coordination/reports/07/20261214-B-P03-P08-title-UI-to-C.md` blob `1893e60e5a4e777b2ab3380f0784965899ffa06e`。Bによる手動run_now成果と明記されており、定時起動成功とはみなさない。
- 機能枝 `work/ui` 実取得HEAD `5b96dc53a1e9689c564cb1ce790e70180994ffc6`。比較ベース `0e4d83a5634084b59c16fd80d42daa0953eff9ae` から4コミット進み、新規対象3ファイルの差分を確認。部品実体のblob: `features/ui/title-screen.mjs` `c6e78dc251f9a2d80af9d3dfca96bc2c622b3467`、`features/ui/title-screen-demo.html` `165746ab25d1add44a0fd6fb8e7939972576042c`、`tests/features/ui/title-screen-browser.py` `04a799f8892049ccad0ec6941f8714eabccab364`。3ファイルの本文をGitHubから直接取得し、実装構造と入力DOM契約を確認した。
- 比較ベースから `work/audio`・`work/vrm`・`work/motion`・`work/perf` はahead=0、差分0。枝があることと製品機能完成を混同しない。
- 直近に確認できたD→A固定成果は旧DDR `research/coordination/reports/06/20261214-1915-D-P01-B-01-to-A.md` blob `2e2223732bbd34372baf2c05506dc1781e3df6b7`。Dの当該19:15定時実成果0、独立判定UNVERIFIED。今回のP03/P08に関するD→A新規固定引継ぎは確認範囲で**未到達**。DDR旧IDはP08へ付替えない。

## Aの今回の是正実行と結果
1. 過去のA割当だけを再配布する前にB成果を再取得。**「work/uiにはまだ実装が0」という旧情報を撤回**。Bが既に作成したタイトル機能を重複制作させず、B→Cの既存固定成果を唯一の継続入力に指定した。これは割当/停滞管理の是正でありAの機能コード制作ではない。
2. `title-screen.mjs` が既存DOM ID `song/difficulty/speed/offset/volume/start` を利用し、元の開始ボタンのクリックを呼ぶこと、`title-screen-demo.html` が既存`index.html`をiframeで読む隔離構造であること、ブラウザ試験が既存DOMを模したスタブに対するものと確認。**本物のindex.htmlのAudioContext・VRM・入力と結合動作することはまだ証明されていない**。
3. B記録には実際のChromiumスタブDOM検査9/9 PASS、iframe合成検査4/4 PASS、実デモのローカル表示試行 `net::ERR_BLOCKED_BY_ADMINISTRATOR` と記載。AはこれらをBの既存記録として受領し、**今回A自身はブラウザ実行・新規テストを実施していない**。局所自己試験PASSを独立検証PASSとして転記しない。
6. `main`の製品index/avatar、既存テスト、stage-guard、ROADMAP、公開設定には手を加えない。研究03-02の床貫通82フレーム、03-03固定支点真値不足、P11・P12未合格を維持。新規Actions手動実行、Codex、追加有料API、VLOID・ビトアス変更なし。[skip ci]

## 実操作・判定・停止原因・次の追跡点
- 本会話で行ったAPI: fetch_file (mainとwork/uiの原本)、fetch (main/作業枝のref、許可報告一覧と内容一覧)、compare_commits (各枝の差分)、GitHub create_fileと保存後のfetch_file（後者は保存成功後に確認）。
- 今回変更したファイル: **本A統括報告1件のみ**。Aは機能コードを変更せず、独立試験・自己承認を行わない。
- GitHubに保存したBの実コード・局所試験は事実として確認、実製品結合・C/D新規成果・独立品質合格はUNVERIFIED。D未到達、B実装済みとの旧状態の矛盾、および実ブラウザのADMINISTRATORブロックが現時点の具体的障害。

今回のA判定：**管理上のB成果受領・具体継続先固定は実行、製品品質と定時自動運転の改善は未検証（UNVERIFIED）**。本ファイルへのGitHub書込完了はcommit/blobを再取得して初めて報告する。
