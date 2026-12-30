import 'fake-indexeddb/auto';
import test from 'node:test';
import assert from 'node:assert/strict';
Object.defineProperty(globalThis,'navigator',{value:{storage:{estimate:async()=>({usage:1024,quota:1000000})}},configurable:true});
Object.defineProperty(globalThis,'BroadcastChannel',{value:undefined,configurable:true});
test('IndexedDB fallback, independent growth, reload, deletion and ZIP restore',async()=>{
 const {db,initialize,uid,deleteVideo}=await import('../src/db');
 const {saveMedia,readMedia}=await import('../src/storage');
 const {tickGrowth}=await import('../src/engine');
 const {emptyMetrics,newEngagement}=await import('../src/types');
 const {importBackup,exportZIP}=await import('../src/backup');
 await initialize();
 const setting=await db.settings.get('main');assert.ok(setting);
 const original=new Blob(['video bytes'],{type:'video/webm'});
 const mediaKey=await saveMedia(original,()=>{});
 assert.equal(await (await readMedia(mediaKey)).text(),'video bytes');
 const now=Date.now(),ids=[uid(),uid()];
 for(const id of ids){const engagement=newEngagement();engagement.mode='custom';engagement.active=true;engagement.seed=1234;engagement.popularity=1;engagement.custom={...engagement.custom,initialRate:100,maxRate:100,minRate:100,decay:0,durationHours:10};engagement.startedAt=now-3600000;engagement.lastCalculatedAt=now-3600000;await db.videos.add({id,ownerId:setting.activeAccountId,title:id,description:'',tags:[],category:'その他',createdAt:now,publishedAt:now,visibility:'public',commentsEnabled:true,showLikes:true,kind:'video',duration:60,width:640,height:360,size:original.size,mime:original.type,mediaKey,metrics:emptyMetrics(),engagement})}
 await tickGrowth();
 const first=await Promise.all(ids.map(id=>db.videos.get(id)));assert.ok(first.every(v=>(v?.metrics.views||0)>50));
 const counts=first.map(v=>v!.metrics.views);
 await tickGrowth();
 const second=await Promise.all(ids.map(id=>db.videos.get(id)));assert.ok(second.every((v,i)=>v!.metrics.views-counts[i]<2));
 const otherId=uid();const originalAccount=(await db.accounts.get(setting.activeAccountId))!;await db.accounts.add({...originalAccount,id:otherId,handle:'@other_test'});
 await db.settings.update('main',{activeAccountId:otherId});
 for(const id of ids){const v=(await db.videos.get(id))!;v.engagement.lastCalculatedAt-=3600000;await db.videos.put(v)}
 await tickGrowth();
 assert.ok((await db.videos.get(ids[0]))!.metrics.views>second[0]!.metrics.views);
 await initialize();assert.equal(await db.videos.count(),2);assert.equal((await db.settings.get('main'))!.activeAccountId,otherId);
 const chunks:Uint8Array[]=[];
 Object.defineProperty(globalThis,'window',{value:{showSaveFilePicker:async()=>({createWritable:async()=>new WritableStream<Uint8Array>({write(chunk){chunks.push(chunk)}})})},configurable:true});
 await exportZIP(()=>{});
 const archive=new Blob(chunks,{type:'application/zip'});
 await importBackup(new File([archive],'backup.zip',{type:'application/zip'}),'replace',()=>{});
 assert.equal(await db.videos.count(),2);
 for(const id of ids){const restored=await db.videos.get(id);assert.ok(restored);assert.equal(await (await readMedia(restored.mediaKey)).text(),'video bytes')}
 for(const id of ids)await deleteVideo(id);
 assert.equal(await db.videos.count(),0);
});
test('OPFS write, reload read and cancellation paths',async()=>{
 const files=new Map<string,Blob>();
 const dir={getFileHandle:async(id:string,opts?:{create?:boolean})=>{if(!opts?.create&&!files.has(id))throw new Error('missing');return{createWritable:async()=>{const chunks:BlobPart[]=[];return{write:async(data:ArrayBuffer)=>{chunks.push(data)},close:async()=>{files.set(id,new Blob(chunks))},abort:async()=>{}}},getFile:async()=>files.get(id)!}},removeEntry:async(id:string)=>{files.delete(id)}};
 Object.defineProperty(globalThis,'navigator',{value:{storage:{getDirectory:async()=>({getDirectoryHandle:async()=>dir}),estimate:async()=>({usage:0,quota:1000000})}},configurable:true});
 const {saveMedia,readMedia,deleteMedia}=await import('../src/storage');
 const key=await saveMedia(new Blob(['persistent bytes'],{type:'video/webm'}),()=>{});
 assert.equal(await (await readMedia(key)).text(),'persistent bytes');
 await deleteMedia(key);
 await assert.rejects(readMedia(key));
 const ctrl=new AbortController();ctrl.abort();
 await assert.rejects(saveMedia(new Blob(['cancel me']),()=>{},ctrl.signal),{name:'AbortError'});
});
