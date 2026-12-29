// Public summary only. Do not query private tables or construct private URLs.
export const rubric=Object.freeze({frame_integrity:15,hierarchy:10,fbx_readback:15,
  mesh_numeric:5,blender_mesh_readback:10,continuity:15,hand_stage:10,hand_crop:5,
  coordinate_validation:5,root_motion:5,foot_ground:5});
const scoreSchema='ooglex.motion.technical-score.v1';
const kinds=new Set(['capture_video','raw_pt','motion_npz','hands_npz','bvh','fbx','fbx_qa',
  'skeleton','white_mesh','comparison_video','report','capture_receipt','hands_receipt','thumbnail','source_video']);
const statuses=new Set(['PASS','FAIL','REVIEW','NOT_TESTED']);
export function scoreSummary(raw){
  if(!raw||raw.schema!==scoreSchema||!raw.criteria||typeof raw.criteria!=='object'||Array.isArray(raw.criteria))return null;
  if(Object.keys(raw.criteria).length!==Object.keys(rubric).length)return null;
  if(!Object.keys(rubric).every(k=>Object.hasOwn(raw.criteria,k)&&statuses.has(raw.criteria[k])))return null;
  // Current rubric has no physically calibrated ground evidence producer.
  if(raw.criteria.foot_ground!=='NOT_TESTED')return null;
  let earned=0,assessed=0,checked=0;
  const criteria=Object.entries(rubric).map(([criterion,weight])=>{
    const status=raw.criteria[criterion];let points=null;
    if(status!=='NOT_TESTED')checked+=weight;
    if(status==='PASS'||status==='FAIL'){points=status==='PASS'?weight:0;earned+=points;assessed+=weight;}
    return {criterion,weight,status,points};
  });
  return {schema:scoreSchema,scope:'TECHNICAL_CONSISTENCY_ONLY',total_possible:100,
    evaluated_weight:checked,assessed_weight:assessed,earned_points:assessed?earned:null,
    score_out_of_100:assessed===100?earned:null,rating:assessed===100?'RATED':assessed?'PARTIAL':'NOT_RATED',criteria};
}
export function archiveSummary(raw){
  if(!raw||raw.schema!=='ooglex.motion.archive-kind-summary.v1'||!Array.isArray(raw.kinds)||
    raw.kinds.length===0||raw.kinds.length!==raw.file_count||new Set(raw.kinds).size!==raw.kinds.length||
    !raw.kinds.every(k=>kinds.has(k))||!raw.kinds.includes('skeleton'))return null;
  return {schema:raw.schema,file_count:raw.kinds.length,kinds:[...raw.kinds].sort()};
}
