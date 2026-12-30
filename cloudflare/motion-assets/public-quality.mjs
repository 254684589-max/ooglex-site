// Deliberate allowlist: never return archive object keys, source videos, task IDs,
// private file metadata, or detailed per-joint records.
import {scoreSummary,archiveSummary} from './technical-summary.mjs';
const status=new Set(['PASS','FAIL','REVIEW','NOT_TESTED']);
const n=(v)=>typeof v==='number'&&Number.isFinite(v)&&v>=0?v:null;
const pct=v=>n(v)!==null&&v<=100?v:null;
const integer=v=>Number.isSafeInteger(v)&&v>=0?v:null;
const choose=(v,values)=>values.includes(v)?v:null;
const s=v=>status.has(v)?v:'NOT_TESTED';
export function projectQuality(raw, sha){
  let o;try{o=JSON.parse(raw);}catch{return null;}
  if(!o||o.candidate_only===true||o.schema!=='ooglex.motion.public-quality.v1'||o.source_sha256!==sha||!/^[a-f0-9]{64}$/.test(sha))return null;
  const t=o.technical||{},q=o.quality||{};
  const rating=scoreSummary(o.technical_rating_v1),inventory=archiveSummary(o.archive_inventory);
  return {schema:o.schema,source_sha256:sha,...(rating?{technical_rating:rating}:{}),...(inventory?{archive_inventory:inventory}:{}),production_version:choose(o.production_version,['V6.2.5.6 R2 · V4']),engine:choose(o.engine,['standard','advanced']),
    technical:{fps:n(t.fps),frames:integer(t.frames),duration_seconds:n(t.duration_seconds),bone_count:integer(t.bone_count),animation_tracks:integer(t.animation_tracks),keyframe_time_points:integer(t.keyframe_time_points),coordinate_system:choose(t.coordinate_system,['GLB Y-up']),animation_type:choose(t.animation_type,['skeletal'])},
    quality:{frame_integrity:s(q.frame_integrity),body_hand_sync:s(q.body_hand_sync),hierarchy:s(q.hierarchy),fbx_readback:s(q.fbx_readback),blender_version:typeof q.blender_version==='string'&&/^\d+\.\d+\.\d+(?: LTS)?$/.test(q.blender_version)?q.blender_version:null,blender_target_matched:typeof q.blender_target_matched==='boolean'?q.blender_target_matched:null,checked_joint_frames:integer(q.checked_joint_frames),max_joint_position_error_m:n(q.max_joint_position_error_m),max_rotation_error_deg:n(q.max_rotation_error_deg),continuity:s(q.continuity),continuity_review_count:integer(q.continuity_review_count),continuity_threshold_deg:n(q.continuity_threshold_deg),left_hand_review_count:integer(q.left_hand_review_count),right_hand_review_count:integer(q.right_hand_review_count),hand_crop:s(q.hand_crop),hand_crop_coverage_percent:pct(q.hand_crop_coverage_percent),hand_crop_area_review_count:integer(q.hand_crop_area_review_count),hand_crop_max_area_ratio:n(q.hand_crop_max_area_ratio),hand_crop_rotation_overlap_count:integer(q.hand_crop_rotation_overlap_count),foot_ground:s(q.foot_ground),root_motion:s(q.root_motion),video_accuracy:s(q.video_accuracy),rating:'NOT_RATED'}};
}
export async function publicMetadata(env,ids){
  if(!ids.length)return new Map();
  // Backwards compatible with deployments that have not applied the migration.
  try{
    if(!await env.DB.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='motion_public_quality_v1'").first())return new Map();
    const {results}=await env.DB.prepare("SELECT q.motion_id,q.source_skeleton_sha256,q.summary_json,q.summary_sha256 FROM motion_public_quality_v1 q JOIN motions m ON m.id=q.motion_id AND m.status='published' AND m.collection_id='chinese-kung-fu' JOIN motion_files f ON f.motion_id=m.id AND f.kind='skeleton' AND f.public_allowed=1 AND f.sha256=q.source_skeleton_sha256 AND f.object_key='chinese-kung-fu/'||m.id||'/skeleton-'||f.sha256||'.glb' WHERE q.motion_id IN ("+ids.map(()=>'?').join(',')+")").bind(...ids).all();
    const entries=[];
    for(const r of results){
      const summary=projectQuality(r.summary_json,r.source_skeleton_sha256);
      if(!summary)continue;
      if(summary.technical_rating||summary.archive_inventory){
        const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(r.summary_json))),v=>v.toString(16).padStart(2,'0')).join('');
        if(digest!==r.summary_sha256){delete summary.technical_rating;delete summary.archive_inventory;}
      }
      entries.push([r.motion_id,summary]);
    }
    return new Map(entries);
  }catch{return new Map();}
}


