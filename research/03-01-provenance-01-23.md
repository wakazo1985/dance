# 03-01 固定元ファイルの再取得照合 1–23
2026-12-12。各固定版から実ファイルを取得し、既存台帳のblob SHAと対象シンボルを照合した。1–16、20–22の19件は既存blob・対象シンボルとも一致。19はCLIスクリプトであり関数宣言の存在を要件とした検査は誤りだったため、実コードの writeVRMA / analyze 呼び出しを確認した。17/18/23は資料・データでありコード件数と分ける。実行範囲は各既存ログを参照し、全機能実行とはしない。
|No|固定元ファイル|blob SHA|照合対象|実行証拠|
|---:|---|---|---|---|
|1|[Player.cpp](https://github.com/stepmania/stepmania/blob/7cbaff8ce2dcbede32dd3d6f3f2d8fafeafd674e/src/Player.cpp)|3bfecf3de568530ead5662f4e872bc555e157157|JudgedRows|48746161322|
|2|[DancingCharacters.cpp](https://github.com/stepmania/stepmania/blob/7cbaff8ce2dcbede32dd3d6f3f2d8fafeafd674e/src/DancingCharacters.cpp)|69b6e7b2cea703a48cbb42b4077c02ede5433b41|DancingCharacters::Update|48746161322（BPM部分）|
|3|[engine.ts](https://github.com/religa/stepfever/blob/bfc323222aae35bbc9a35c7ec2ab7ccf3d0a9268/packages/core/src/judgment/engine.ts)|99c2830eb34a2bf10b7f3613c155074f9e408846|judgeHit|48734559348|
|4|[game.js](https://github.com/JonJWong/In-the-Browser/blob/c9ebde7fafa7a65b3f6457f3ffdaafb5c6d25693/src/game/game.js)|19ff432a9d407295fc0caf42247ea5b4b48046fd|metricsIni|48819924531（描画）・検証台帳（判定）|
|5|[renderer.js](https://github.com/koneko/4koneko/blob/7d52f8a6e4c6e86b1e2a4b3533a49cfc2bf43717/rwk/renderer.js)|54300c8ffd945cf52305f81c6a2fe2c90132e53c|Renderer|48819479282|
|6|[chart.js](https://github.com/ctbot000/rhythm-game/blob/1a42d2e082cdf3890b4fca886484973db49df0e2/js/chart.js)|5ddfed1b151a66566f9d7812c6bab2da33ce7e90|buildChart|03-pulsegrid-results.json|
|7|[game.gd](https://github.com/emirthab/dance-game-godot/blob/593d1f8841e5646d6bbc25e7ca775b2c27ccdacc/scripts/game.gd)|085a437589acc82d1702a8ba012de247df315a35|_input|48747809832|
|8|[DancerController.cs](https://github.com/DominikEndrych/Yakuza-Dancing-Game/blob/fe27aeb3a6b0442730891f65ddcb2b836500ca1d/Yakuza%20Dancing%20Game/Assets/Scripts/DancerController.cs)|fb56864a2412ec8f9a69b84d16b2682e7973b43f|ChangeAnimation|48748236781|
|9|[main.js](https://github.com/wmasday/dance-duel/blob/2eeb972f07799a1841160819b04cc080a2d097ea/main.js)|689db5507301de6a9e8f01c39aae6de6cb2e88c6|handleInput|48740186753（build）・検証台帳（元関数）|
|10|[index.html](https://github.com/bntre/threejs-osc-dance/blob/b1593adaca51aac0899955e43a048b938db052c7/index.html)|246ee3b81f53efe15d78610793ac9c2d8dfcadb0|calculateTimescale|48764492141|
|11|[app.js](https://github.com/Hrhcoolshegs/beatbricks-live/blob/37e82202319dab6cfab775fae4d7a52eed41441a/web/app.js)|ac4e2fefa187d9da6cb92dfdc525944065416af6|class Dancer|48750374021|
|12|[engine.py](https://github.com/NVlabs/motionbricks/blob/54fc563aeaaf819a753d72cc9fdc6713989cdd43/motionbricks/model/soma/engine.py)|fbf502ba8d33d853044060d01b67f7d7f245775a|create_input|48736479019|
|13|[controller.cpp](https://github.com/orangeduck/Motion-Matching/blob/57b7250e0d34a4e456a34d47e24c2f05fdcc711e/controller.cpp)|16a3a2e3acfe3ddae676bfd09cb7c8778668f0e3|inertialize_pose_transition|48819580565|
|14|[genoview.c](https://github.com/orangeduck/GenoView-InverseKinematics/blob/3b9920c7dd5436c5bc05f045002a64f085c69a9d/genoview.c)|439410895dd735e7cca515e0f29a1fe9ecfcbbba|TwoBoneInverseKinematics|48749895741|
|15|[VRMHumanoid.ts](https://github.com/pixiv/three-vrm/blob/52e006029a3180f004a3fcbcdbfe2cb8ee193d89/packages/three-vrm-core/src/humanoid/VRMHumanoid.ts)|8d6e4c1ac64442dee26f77494050c6487e84d3f1|getNormalizedBoneNode|48736004176|
|16|[loader-plugin.html](https://github.com/pixiv/three-vrm/blob/52e006029a3180f004a3fcbcdbfe2cb8ee193d89/packages/three-vrm-animation/examples/loader-plugin.html)|e0e3548a98b8b1c5958727adac6584ec8d95ab2e|createVRMAnimationClip|48763381073|
|17|[VRoid公式](https://vroid.pixiv.help/hc/ja/articles/4402394424089)|資料|利用条件・モデル仕様|01-source-audit.md|
|18|[CMU](https://mocap.cs.cmu.edu/)|原本データのSHAは03-02-reference-results.md|ASF/AMC/C3D・60Hz|48799620502等|
|19|[cmu2vrma.mjs](https://github.com/sanamiy/open-vrma/blob/c5cab0b909233d593d7f9517d7ecf9da67430a31/tools/cmu2vrma.mjs)|f211f26ca11ea013c4a3bb19fbd4cd78bceeef57|CLI writeVRMA/analyze・UNIT|48795360580|
|20|[comparison.ts](https://github.com/JoeyWangTW/groovy/blob/7aebdba8cc4a94251598a973e6e6996350df1300/src/scoring/comparison.ts)|9bf92eb80acf3c4ea57d84689c1664c8e6e5aed1|comparePoses|48736004176|
|21|[game.js](https://github.com/yingwang/justmove/blob/17a237f5d1f5fd34fa5611a423d6c4115614757d/game.js)|20639b372100c339cf90459af71bce8b6f0ff847|landmarksToAvatarOpts|03-verification-matrix.md|
|22|[pose_extractor.py](https://github.com/algomlop/Clone-Dance/blob/baadbea229cfc8d5ddd93cff78d49e25b17595aa/pose_extractor.py)|dee85a0c3d1b32631477d80da0a96ae003ad1163|extract_from_video|48821255258・48822433661|
|23|[GitHub Pages公式](https://docs.github.com/en/get-started/start-your-journey/deploying-your-website-automatically)|資料|公開処理|48746726255|
