shader_type spatial;
render_mode unshaded,cull_disabled,depth_draw_never,fog_disabled;
uniform sampler2D grain:repeat_enable,filter_linear_mipmap;
varying vec3 pos;
void vertex(){pos=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;}
void fragment(){
 vec2 q=vec2(pos.x+pos.z*.48,pos.y*2.6)*.029;
 float m=texture(grain,q+vec2(TIME*.009,.0)).r;
 float b=texture(grain,q*2.3-vec2(TIME*.012,.0)).r;
 vec2 k=UV*2.-1.;
 float rim=clamp(1.-dot(k,k),0.,1.);
 ALBEDO=vec3(.24,.38,.46);
 ALPHA=rim*rim*smoothstep(.29,.66,.68*m+.32*b)*.59*smoothstep(5.,18.,length(CAMERA_POSITION_WORLD-pos));
}
