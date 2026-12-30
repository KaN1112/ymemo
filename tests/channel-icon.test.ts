import 'fake-indexeddb/auto';
import test from 'node:test';
import assert from 'node:assert/strict';

test('channel icon survives profile edits and database reopen',async()=>{
 const {db,initialize}=await import('../src/db');
 const {updateAsset,saveChannelDetails}=await import('../src/actions');
 const {readAsset}=await import('../src/storage');
 await initialize();
 const accountId=(await db.settings.get('main'))!.activeAccountId;
 const before=(await db.accounts.get(accountId))!;
 await updateAsset(accountId,'avatarKey',new File(['first icon'],'icon.png',{type:'image/png'}));
 const firstKey=(await db.accounts.get(accountId))!.avatarKey;
 assert.ok(firstKey);
 assert.equal(await (await readAsset(firstKey))!.text(),'first icon');
 await saveChannelDetails(accountId,{
  name:'Edited channel',handle:before.handle,description:before.description,
  subscriberCount:before.subscriberCount,country:before.country,
  joinedAt:before.joinedAt,links:before.links,verified:before.verified,
 });
 db.close();
 await db.open();
 assert.equal((await db.accounts.get(accountId))!.avatarKey,firstKey);
 assert.equal(await (await readAsset(firstKey))!.text(),'first icon');
 await updateAsset(accountId,'avatarKey',new File(['new icon'],'new-icon.png',{type:'image/png'}));
 const secondKey=(await db.accounts.get(accountId))!.avatarKey;
 assert.ok(secondKey);
 assert.notEqual(secondKey,firstKey);
 assert.equal(await (await readAsset(secondKey))!.text(),'new icon');
 assert.equal(await readAsset(firstKey),undefined);
 db.close();
});
