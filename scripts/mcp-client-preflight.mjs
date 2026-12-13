// Read-only server preflight, NOT proof of a native Dots/Muse session.
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {Client,StreamableHTTPClientTransport} from '@modelcontextprotocol/client';
const profileId=process.argv[2];
const profiles=JSON.parse(await readFile(new URL('../integrations/roadtag/profiles.json',import.meta.url),'utf8'));
assert(Object.hasOwn(profiles,profileId||''),'Usage: node scripts/mcp-client-preflight.mjs dots|muse');
const profile=profiles[profileId];
assert.equal(profile.endpoint,'https://roadtag.org/api/mcp-chatgpt');
const result={profile:profileId,client:'roadtag-sdk-preflight',status:'pending',nativeHost:'not_run',nativePhotoWrite:'not_run',writes:0,checks:[]};
const client=new Client({name:`roadtag-sdk-preflight-${profileId}`,version:'0.1.0'});
async function json(url){const response=await fetch(url,{signal:AbortSignal.timeout(15000),redirect:'error'});assert.equal(response.status,200);return response.json();}
try{
 await client.connect(new StreamableHTTPClientTransport(new URL(profile.endpoint)));
 const {tools}=await client.listTools();
 assert.deepEqual(tools.map(t=>t.name).sort(),['resolve_location','search_nearby_reports','get_report','create_report','add_observation'].sort());
 result.checks.push('HTTP initialize and exactly five tools');
 for(const tool of tools){
  const write=['create_report','add_observation'].includes(tool.name);
  assert.equal(tool.annotations?.readOnlyHint,!write);
  assert.equal(tool.inputSchema.additionalProperties,false);
  assert(tool.securitySchemes?.some(s=>s.type==='oauth2')||tool._meta?.securitySchemes?.some(s=>s.type==='oauth2'));
 }
 result.checks.push('OAuth declaration, strict schemas, honest read/write annotations');
 const create=tools.find(t=>t.name==='create_report');
 assert(create.inputSchema.required.includes('photo_file'));
 const file=create.inputSchema.properties.photo_file;
 assert.deepEqual(Object.keys(file.properties).sort(),['download_url','file_id','file_name','mime_type']);
 assert.deepEqual([...file.required].sort(),['download_url','file_id']);
 assert.deepEqual(create._meta?.['openai/fileParams'],['photo_file']);
 assert.match(create.description,/不要再要求第二次確認/);
 result.checks.push('Required photo file and OpenAI attachment metadata; explicit request authorization');
 const resource=await json('https://roadtag.org/.well-known/oauth-protected-resource/api/mcp-chatgpt');
 assert.equal(resource.resource,profile.endpoint);
 assert.deepEqual(resource.authorization_servers,['https://ifcicahnrpkwjcxmnmug.supabase.co/auth/v1']);
 const auth=await json(resource.authorization_servers[0]+'/.well-known/openid-configuration');
 assert.equal(auth.issuer,resource.authorization_servers[0]);
 for(const key of ['authorization_endpoint','token_endpoint'])assert.equal(new URL(auth[key]).origin,new URL(auth.issuer).origin);
 assert(auth.code_challenge_methods_supported?.includes('S256'));
 result.checks.push('Published protected resource, expected issuer, OAuth endpoints and S256');
 result.status='server_preflight_pass';
 result.pending=['Native account connection and client authorization','Actual original-photo transfer','Authorized native case creation, readback and no-duplicate retry'];
}catch(error){result.status='failed';result.error=error instanceof assert.AssertionError?'Compatibility assertion failed':error.name;process.exitCode=1;}
finally{
 await client.close();
 await mkdir('output/client-compatibility',{recursive:true});
 await writeFile(`output/client-compatibility/${profileId}.json`,JSON.stringify(result,null,2));
 console.log(JSON.stringify(result));
}
