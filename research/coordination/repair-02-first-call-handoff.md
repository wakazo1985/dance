# 修正02 初回呼出しでの引継ぎ保全
運用用の既存GitHub API呼出し手順。製品コードではない。実タスクは test=false のみ。検査用索引を正式入力にしない。取得した現行正本に従い、保全後も同じ一件の実作業と進捗報告を続ける。

```js
async function firstHandoff(role,test=false){
  const repo="wakazo1985/dance",ids={A:"6b1f9595f1148191985606a990eedf88",B:"6b1f96bc5da4819186e695dee36590db",C:"6b1f96b6a8388191ab09efdfa53c283f",D:"6b1f96a3430c8191ad70d26a3ca97de5"},prev={A:"D",B:"A",C:"B",D:"C"},next={A:"B",B:"C",C:"D",D:"A"},base="research/coordination/reports/",index=(r)=>base+(r==="A"?"01":"07")+"/LATEST-"+r+"-to-"+next[r]+".json",get=async path=>(await tools.mcp__GitHub__fetch_file({repository_full_name:repo,path,ref:"main"})).result;
  if(!ids[role]||(test&&role!=="B"))throw Error("invalid role");
  const op=test?base+"07/repair-02-B-to-C-test-index.json":index(role);
  const [ag,rm,iv,ov,history]=await Promise.all([get("AGENTS.md"),get("research/coordination/production-roadmap-16.md"),get(index(prev[role])),get(op),tools.mcp__Automations__peek({jawbone_id:ids[role],include_recent_runs:true}).catch(()=>null)]);
  const i=JSON.parse(iv.content),o=JSON.parse(ov.content);
  if(i.from!==prev[role]||i.to!==role||o.from!==role||o.to!==next[role]||!i.report_path||!o.report_path)throw Error("route mismatch");
  const [s,old]=await Promise.all([get(i.report_path),get(o.report_path)]);
  if(s.sha!==i.report_blob_sha||old.sha!==o.report_blob_sha)throw Error("report SHA mismatch");
  const candidate=history?.automations?.find(x=>x.id===ids[role])?.run_details?.last_run;
  const run=!test&&candidate?.recorded_status==="in_progress"?candidate.id:null;
  const rootIndex=role==="A"?o:i,rootPath=rootIndex.work_report_path||rootIndex.report_path,rootSha=rootIndex.work_report_blob_sha||rootIndex.report_blob_sha;
  const root=rootPath===i.report_path?s:rootPath===o.report_path?old:await get(rootPath);
  if(root.sha!==rootSha)throw Error("work report SHA mismatch");
  const fields=root.content.split("\n").filter(l=>/^(対象[：:]|再開点[：:]|次[：:]|既承認残件[：:]|A\/D実務[：欄]|同一既承認)/.test(l)).slice(0,12);
  const path=base+(role==="A"?"01":"07")+"/"+(test?"repair-02-first-call-test-":"handoff-")+role+"-"+ov.sha.slice(0,16)+"-"+(run||i.report_blob_sha.slice(0,16))+".md";
  const content=["# "+role+"→"+next[role]+" "+(test?"検査専用":"引継ぎ保全"),"kind="+(test?"transport_test":"carryover")+" / work_status=UNVERIFIED / 新規制作成果0","run_id="+(run||"未取得"),"現行正本 AGENTS "+ag.sha+" / 16工程 "+rm.sha,"正式受信 "+i.report_path+" / input_report_blob_sha="+s.sha,"前回送信 "+o.report_path+" / "+old.sha,"既承認作業参照 "+rootPath+" / "+rootSha,"既承認の一件・成果・残件・A/D実務欄は上記固定報告を参照して保持。旧命令文は現行指示として扱わない。"+(role==="A"?"Aは新たな割当を決定せず、直前の正式B割当を維持。":""),...fields.map(l=>"既存記録（証拠）: "+l),"現行工程 "+i.stage+" の同一残件を直ちに再開。今回の技術作業の成功を示す記録ではない。"].join("\n")+"\n";
  let created=null;
  try{created=(await tools.mcp__GitHub__create_file({repository_full_name:repo,path,content,branch:"main",message:"[skip ci] "+role+" preserve verified handoff"})).result.commit_sha;}catch(e){const existing=await get(path);if(existing.content!==content)throw e;}
  const saved=await get(path);if(saved.content!==content)throw Error("saved report mismatch");
  const payload={schema:1,from:role,to:next[role],stage:i.stage,kind:test?"transport_test":"carryover",work_status:"UNVERIFIED",run_id:run,run_id_note:run?"in_progress observation":"実行ID未取得",report_path:path,report_blob_sha:saved.sha,input_report_blob_sha:s.sha,previous_report_path:o.report_path,previous_report_blob_sha:old.sha,work_report_path:rootPath,work_report_blob_sha:rootSha};
  const u=await tools.mcp__GitHub__update_file({repository_full_name:repo,path:op,sha:ov.sha,branch:"main",content:JSON.stringify(payload,null,2)+"\n",message:"[skip ci] "+role+" advance verified handoff index"});
  const verify=JSON.parse((await get(op)).content),received=await get(verify.report_path);
  if(verify.report_blob_sha!==received.sha||received.content!==content||verify.input_report_blob_sha!==s.sha||verify.from!==role||verify.to!==next[role])throw Error("receiver verification mismatch");
  text({role,test,report:path,report_sha:saved.sha,received_sha:s.sha,index_commit:u.result.commit_sha,create_commit:created,run_id:run,work_report_path:rootPath,work_report_blob_sha:rootSha,pass:true});
}
await firstHandoff('B', false);
```
