import assert from 'node:assert/strict';
import {projectQuality, publicMetadata} from './public-quality.mjs';
const sha='a'.repeat(64),id='b'.repeat(32);
const input={schema:'ooglex.motion.public-quality.v1',source_sha256:sha,production_version:'V6.2.5.6 R2 · V4',technical:{frames:120,bone_count:55,animation_tracks:56,private_path:'private/raw.mp4'},quality:{continuity:'REVIEW',continuity_review_count:245,fbx_readback:'PASS',blender_version:'4.3.2',rating:'S',private_joint_details:['secret']},task_id:'secret'};
const raw=JSON.stringify(input),summary=projectQuality(raw,sha);
assert.equal(summary.quality.continuity_review_count,245);assert.equal(summary.quality.rating,'NOT_RATED');
assert.equal(summary.quality.body_hand_sync,'NOT_TESTED');assert.equal(summary.technical.bone_count,55);
assert.ok(!JSON.stringify(summary).includes('secret'));assert.ok(!JSON.stringify(summary).includes('private/'));
assert.equal(projectQuality(raw,'f'.repeat(64)),null);
assert.equal(projectQuality('{',sha),null);
const db={prepare(sql){if(sql.includes('sqlite_master'))return {first:async()=>({name:'motion_public_quality_v1'})};assert.ok(sql.includes("m.status='published'")&&sql.includes("f.public_allowed=1")&&sql.includes("f.sha256=q.source_skeleton_sha256"));return {bind(...args){assert.deepEqual(args,[id]);return {all:async()=>({results:[{motion_id:id,source_skeleton_sha256:sha,summary_json:raw}]})}}}}};
assert.equal((await publicMetadata({DB:db},[id])).get(id).technical.frames,120);
assert.equal((await publicMetadata({DB:{prepare(){return {first:async()=>null}}}},[id])).size,0);
assert.equal((await publicMetadata({DB:{prepare(){throw Error('missing DB')}}},[id])).size,0);
console.log('PASS public metadata projection, unknown states, wrong hash, publication SQL guards, migration fallback');


const crop={...input,quality:{hand_crop:'REVIEW',hand_crop_coverage_percent:100,hand_crop_area_review_count:9,hand_crop_max_area_ratio:153.28,hand_crop_rotation_overlap_count:25,blender_version:'4.5.13 LTS',private_area_review_records:[{box:[0,1,2,3],file:'secret'}]}};
const projected=projectQuality(JSON.stringify(crop),sha);
assert.equal(projected.quality.hand_crop_area_review_count,9);
assert.equal(projected.quality.blender_version,'4.5.13 LTS');
assert.equal(projected.quality.hand_crop_coverage_percent,100);
assert.equal(projected.quality.hand_crop_rotation_overlap_count,25);
assert.equal(projected.quality.hand_crop_max_area_ratio,153.28);
assert.ok(!JSON.stringify(projected).includes('secret'));
assert.equal(summary.quality.hand_crop,'NOT_TESTED');
assert.equal(summary.quality.hand_crop_area_review_count,null);
crop.quality.hand_crop_coverage_percent=101;
assert.equal(projectQuality(JSON.stringify(crop),sha).quality.hand_crop_coverage_percent,null);
console.log('PASS crop summary allowlist, legacy missing states, percentage bounds, LTS label');


// The optional fields are never inferred from old summaries or private records.
const kinds14=['capture_video','raw_pt','motion_npz','hands_npz','bvh','fbx','fbx_qa','skeleton','white_mesh','comparison_video','report','capture_receipt','hands_receipt','thumbnail'];
const criteria={frame_integrity:'PASS',hierarchy:'PASS',fbx_readback:'PASS',mesh_numeric:'NOT_TESTED',blender_mesh_readback:'NOT_TESTED',continuity:'REVIEW',hand_stage:'NOT_TESTED',hand_crop:'REVIEW',coordinate_validation:'NOT_TESTED',root_motion:'REVIEW',foot_ground:'NOT_TESTED'};
const extra={...input,archive_inventory:{schema:'ooglex.motion.archive-kind-summary.v1',file_count:14,kinds:kinds14,private_key:'private/secret'},
 technical_rating_v1:{schema:'ooglex.motion.technical-score.v1',criteria,earned_points:999,secret:'secret'}};
const result=projectQuality(JSON.stringify(extra),sha);
assert.equal(result.archive_inventory.file_count,14);
assert.equal(result.technical_rating.earned_points,40);
assert.equal(result.technical_rating.assessed_weight,40);
assert.equal(result.technical_rating.evaluated_weight,65);
assert.equal(result.technical_rating.score_out_of_100,null);
assert.equal(result.technical_rating.rating,'PARTIAL');
assert.ok(!JSON.stringify(result).includes('secret'));
assert.equal(summary.archive_inventory,undefined);
assert.equal(summary.technical_rating,undefined);
assert.equal(projectQuality(JSON.stringify({...extra,candidate_only:true}),sha),null);
const invalid=structuredClone(extra);invalid.archive_inventory.kinds.push('private/key');
invalid.technical_rating_v1.criteria.foot_ground='PASS';
const rejected=projectQuality(JSON.stringify(invalid),sha);
assert.equal(rejected.archive_inventory,undefined);
assert.equal(rejected.technical_rating,undefined);
console.log('PASS exact approved archive-kind summary, partial rating, fail closed, candidate isolation, privacy');

// Exercise the actual D1-compatible SQL, not only the mocked query.
import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import worker from './worker.mjs';
const sqlite=new DatabaseSync(':memory:');
for(const migration of ['0001_catalog.sql','0004_public_quality.sql'])sqlite.exec(readFileSync(new URL('./migrations/'+migration,import.meta.url),'utf8'));
sqlite.prepare("INSERT INTO motions(id,collection_id,name,category,duration,fps,frames,status,license,publication_note) VALUES(?,'chinese-kung-fu','test','test',4,30,120,'published','test license','test note')").run(id);
sqlite.prepare('INSERT INTO motion_files VALUES(?,?,?,?,?,1)').run(id,'skeleton','chinese-kung-fu/'+id+'/skeleton-'+sha+'.glb',10,sha);
sqlite.prepare('INSERT INTO motion_files VALUES(?,?,?,?,?,0)').run(id,'npz','private/secret',20,'e'.repeat(64));
sqlite.prepare('INSERT INTO motion_public_quality_v1(motion_id,source_skeleton_sha256,summary_json,summary_sha256) VALUES(?,?,?,?)').run(id,sha,JSON.stringify(extra),createHash('sha256').update(JSON.stringify(extra)).digest('hex'));
let reads=0;
const localEnv={DB:{prepare(sql){let args=[];return {bind(...a){args=a;return this},async all(){return{results:sqlite.prepare(sql).all(...args)}},async first(){return sqlite.prepare(sql).get(...args)||null}}}},ASSETS:{async head(){reads++;throw Error('must not read private object')}}};
const fetchLocal=path=>worker.fetch(new Request('https://test.invalid'+path),localEnv);
let list=await (await fetchLocal('/v1/collections/chinese-kung-fu')).json();
assert.equal(list.total,1);
assert.equal(list.records[0].metadata.archive_inventory.file_count,14);
assert.deepEqual(list.records[0].files.map(x=>x.kind),['skeleton']);
assert.equal((await fetchLocal('/v1/assets/'+id+'/npz')).status,404);
assert.ok(!JSON.stringify(list).includes('private/secret'));
sqlite.exec("UPDATE motion_public_quality_v1 SET summary_sha256='"+'0'.repeat(64)+"'");
const badHash=await (await fetchLocal('/v1/assets/'+id+'/metadata')).json();
assert.equal(badHash.technical_rating,undefined);assert.equal(badHash.archive_inventory,undefined);
assert.equal(badHash.technical.frames,120);
sqlite.exec("UPDATE motions SET status='private'");
assert.equal((await (await fetchLocal('/v1/collections/chinese-kung-fu')).json()).total,0);
assert.equal((await fetchLocal('/v1/assets/'+id+'/metadata')).status,404);
assert.equal(reads,0);
sqlite.exec("UPDATE motions SET status='published'; UPDATE motion_files SET public_allowed=0 WHERE kind='skeleton';");
assert.equal((await fetchLocal('/v1/assets/'+id+'/metadata')).status,404);
sqlite.close();
console.log('PASS actual SQLite Worker catalog metadata, private object denied, private/revoked asset unavailable');

// Run the actual detail renderer without loading Three.js or downloading assets.
import vm from 'node:vm';
const frontend=readFileSync(new URL('../../motion-studio/chinese-kung-fu.mjs',import.meta.url),'utf8');
const labels=frontend.slice(frontend.indexOf('const kinds='),frontend.indexOf('let records='));
const renderer=frontend.slice(frontend.indexOf('function fact('),frontend.indexOf('const format='));
const makeElement=tag=>({tag,textContent:'',children:[],replaceChildren(...x){this.children=x},append(...x){this.children.push(...x)}});
const factsNode=makeElement('dl');
const renderContext={document:{createElement:makeElement},$:()=>factsNode,api:'https://test.invalid'};
vm.runInNewContext(labels+renderer,renderContext);
const record={id,name:'fixture',category:'test',duration:4,fps:30,frames:120,metadata:result,files:[{kind:'skeleton'}]};
renderContext.facts(record);
const rendered=factsNode.children.map(x=>x.textContent).join('|');
assert.ok(rendered.includes('已核验归档文件|14 项（非格式数量）'));
assert.ok(rendered.includes('融合动作 NPZ|已归档 · 未公开下载'));
assert.ok(rendered.includes('骨骼 GLB|授权下载'));
assert.ok(rendered.includes('技术得分|40 / 40（仅已定分项）'));
assert.deepEqual(factsNode.children.filter(x=>x.tag==='a').map(x=>x.href),['https://test.invalid/v1/assets/'+id+'/metadata']);
renderContext.facts({...record,metadata:summary});
assert.ok(factsNode.children.map(x=>x.textContent).join('|').includes('完整归档清单|未提供公开核验摘要'));
console.log('PASS actual detail renderer: known archive kinds, partial score, no private links, historical fallback');
