# 修正03 初回処理の停止原因切り分け・修正版
修正02の既存手順を改修。旧版 eea12a939f0a8a7bd4b52995d58215f544fb106d は証拠。履歴取得を初回書込みの依存から外す。正本を先に確定、失敗時は停止段階と実エラーを記録し正式索引を保全。実run IDは後続progressに実測値を記録。初回保存後に実作業を継続。運用処理のみ。

```js
async function firstHandoff(role,test=false){
  const repo="wakazo1985/dance",ids={A:"6b1f9595f1148191985606a990eedf88",B:"6b1f96bc5da4819186e695dee36590db",C:"6b1f96b6a8388191ab09efdfa53c283f",D:"6b1f96a3430c8191ad70d26a3ca97de5"},prev={A:"D",B:"A",C:"B",D:"C"},next={A:"B",B:"C",C:"D",D:"A"},base="research/coordination/reports/",index=(r)=>base+(r==="A"?"01":"07")+"/LATEST-"+r+"-to-"+next[r]+".json",get=async path=>(await tools.mcp__GitHub__fetch_file({repository_full_name:repo,path,ref:"main"})).result;
  if(!ids[role]||(test&&role!=="B"))throw Error("invalid role");
  const op=test?base+"07/repair-02-B-to-C-test-index.json":index(role);
  let step="authority",inputSha=null,outputSha=null,reportPath=null,reportSha=null;
  try{
  const [ag,rm]=await Promise.all([get("AGENTS.md"),get("research/coordination/production-roadmap-16.md")]);
  step="indices";
  const [iv,ov]=await Promise.all([get(index(prev[role])),get(op)]);
  inputSha=iv.sha;outputSha=ov.sha;
  const i=JSON.parse(iv.content),o=JSON.parse(ov.content);
  if(i.from!==prev[role]||i.to!==role||o.from!==role||o.to!==next[role]||!i.report_path||!o.report_path)throw Error("route mismatch");
  step="report_read";
  const [s,old]=await Promise.all([get(i.report_path),get(o.report_path)]);
  if(s.sha!==i.report_blob_sha||old.sha!==o.report_blob_sha)throw Error("report SHA mismatch");
  const run=null; // Nonessential history must not block initial write. Record actual observed run ID in subsequent progress report.
  step="work_root";
  const rootIndex=role==="A"?o:i,rootPath=rootIndex.kind==="carryover"&&rootIndex.work_report_path?rootIndex.work_report_path:rootIndex.report_path,rootSha=rootIndex.kind==="carryover"&&rootIndex.work_report_blob_sha?rootIndex.work_report_blob_sha:rootIndex.report_blob_sha;
  const root=rootPath===i.report_path?s:rootPath===o.report_path?old:await get(rootPath);
  if(root.sha!==rootSha)throw Error("work report SHA mismatch");
  const fields=root.content.split("\n").filter(l=>/^(対象[：:]|再開点[：:]|次[：:]|既承認残件[：:]|A\/D実務[：欄]|同一既承認)/.test(l)).slice(0,12);
  const path=base+(role==="A"?"01":"07")+"/"+(test?"repair-02-first-call-test-":"handoff-")+role+"-"+ov.sha.slice(0,16)+"-"+(run||i.report_blob_sha.slice(0,16))+".md";
  const content=["# "+role+"→"+next[role]+" "+(test?"検査専用":"引継ぎ保全"),"kind="+(test?"transport_test":"carryover")+" / work_status=UNVERIFIED / 新規制作成果0","run_id="+(run||"未取得"),"現行正本 AGENTS "+ag.sha+" / 16工程 "+rm.sha,"正式受信 "+i.report_path+" / input_report_blob_sha="+s.sha,"前回送信 "+o.report_path+" / "+old.sha,"既承認作業参照 "+rootPath+" / "+rootSha,"既承認の一件・成果・残件・A/D実務欄は上記固定報告を参照して保持。旧命令文は現行指示として扱わない。"+(role==="A"?"Aは新たな割当を決定せず、直前の正式B割当を維持。":""),...fields.map(l=>"既存記録（証拠）: "+l),"現行工程 "+i.stage+" の同一残件を直ちに再開。今回の技術作業の成功を示す記録ではない。"].join("\n")+"\n";
  reportPath=path;step="report_create";
  let created=null;
  try{created=(await tools.mcp__GitHub__create_file({repository_full_name:repo,path,content,branch:"main",message:"[skip ci] "+role+" preserve verified handoff"})).result.commit_sha;}catch(e){let existing;try{existing=await get(path)}catch(_){throw e}if(existing.content!==content)throw e;}
  step="report_verify";
  const saved=await get(path);reportSha=saved.sha;if(saved.content!==content)throw Error("saved report mismatch");
  const payload={schema:1,from:role,to:next[role],stage:i.stage,kind:test?"transport_test":"carryover",work_status:"UNVERIFIED",run_id:run,run_id_note:"初回保存を優先。実行履歴の実測IDは後続progressで記録",report_path:path,report_blob_sha:saved.sha,input_report_blob_sha:s.sha,previous_report_path:o.report_path,previous_report_blob_sha:old.sha,work_report_path:rootPath,work_report_blob_sha:rootSha};
  step="index_update";
  const u=await tools.mcp__GitHub__update_file({repository_full_name:repo,path:op,sha:ov.sha,branch:"main",content:JSON.stringify(payload,null,2)+"\n",message:"[skip ci] "+role+" advance verified handoff index"});
  step="index_verify";
  const verify=JSON.parse((await get(op)).content),received=await get(verify.report_path);
  if(verify.report_blob_sha!==received.sha||received.content!==content||verify.input_report_blob_sha!==s.sha||verify.from!==role||verify.to!==next[role])throw Error("receiver verification mismatch");
  text({role,test,report:path,report_sha:saved.sha,received_sha:s.sha,index_commit:u.result.commit_sha,create_commit:created,run_id:run,work_report_path:rootPath,work_report_blob_sha:rootSha,pass:true});
  }catch(e){
    const error=String(e),diagnostic={role,step,error,input_index_sha:inputSha,output_index_sha:outputSha,report_path:reportPath,report_blob_sha:reportSha,work_status:"UNVERIFIED",production_success:false,test};
    const tag=(outputSha||inputSha||"no-index").slice(0,16),dp=base+(role==="A"?"01":"07")+"/repair-03-"+(test?"test-":"")+"error-"+role+"-"+tag+"-"+step+".json";
    let diagnosticSaved=false,diagnosticError=null;
    const body=JSON.stringify(diagnostic,null,2)+"\n";
    try{try{await tools.mcp__GitHub__create_file({repository_full_name:repo,path:dp,content:body,branch:"main",message:"[skip ci] Record handoff failure checkpoint"});}catch(ex){const existing=await get(dp);if(existing.content!==body)throw ex;}diagnosticSaved=(await get(dp)).content===body;}catch(ex){diagnosticError=String(ex);}
    text({...diagnostic,pass:false,diagnostic_path:dp,diagnosticSaved,diagnosticError});
    return {pass:false,...diagnostic,diagnosticSaved,diagnosticError};
  }
}
await firstHandoff('B', false);
```

## 局所検査結果（現在の実入力を用いたメモリ試験、書込は代替）
```json
{
  "oldConflictThrowsWithoutDiagnostic": true,
  "conflictPreservedAndLogged": true,
  "createFailureLogged": true,
  "readFailureLogged": true,
  "historyDependencyRemoved": true,
  "chain": true,
  "authorityFirst": true
}
```
