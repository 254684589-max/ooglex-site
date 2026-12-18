shader_type spatial;
render_mode cull_disabled,unshaded;
uniform sampler2D grain:repeat_enable,filter_linear_mipmap;
varying vec3 p;
varying vec3 normal;
void vertex(){
 p=VERTEX;
 normal=NORMAL;
}
void fragment(){
 vec2 uv=vec2(p.x+p.z*.79,p.y*.26);
 float rock=texture(grain,uv*.043).r;
 float detail=texture(grain,uv*.24).r;
 float light=abs(dot(normal,vec3(.74,.28,-.58)));
 float fog=1.-smoothstep(2.,24.,p.y+rock*7.);
 vec3 shade=mix(vec3(.008,.023,.034),vec3(.056,.099,.129),light*(.22+rock*.49+.29*detail));
 ALBEDO=mix(shade,vec3(.095,.185,.205),fog*.79);
}
