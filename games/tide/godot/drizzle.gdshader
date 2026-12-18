shader_type spatial;
render_mode unshaded,cull_disabled,depth_draw_never;
varying float visibility;
void vertex(){
 vec3 anchor=INV_VIEW_MATRIX[3].xyz;
 vec3 a=INSTANCE_CUSTOM.xyz;
 float phase=fract(a.y-TIME*(.81+a.x*.37));
 vec3 p=vec3(fract(a.x+TIME*.086)*18.-9.,phase*12.-6.,a.z*18.-9.);
 visibility=(1.-smoothstep(6.,9.,length(p)))*smoothstep(.45,1.75,length(p));
 vec3 side=INV_VIEW_MATRIX[0].xyz;
 vec3 v=p+anchor;
 if(abs(v.x)>5. && abs(v.x)<17. && v.y<4.7){
  if((v.x<0. && (abs(v.z-120.)<5. || abs(v.z+10.)<5.)) ||
     (v.x>0. && (abs(v.z-88.)<5. || (v.z>27. && v.z<61.)))) visibility=0.;
 }
 VERTEX=v-anchor+VERTEX.y*vec3(-.15,1.,0.)+side*VERTEX.x;
}
void fragment(){
 ALBEDO=vec3(.54,.72,.88);
 ALPHA=.29*visibility*(1.-abs(UV.y*2.-1.));
}
