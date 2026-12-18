shader_type spatial;
render_mode cull_disabled,unshaded;
void vertex(){
 vec3 p=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;
 VERTEX.x+=.075*sin(TIME*1.5+p.z*.67+p.y)*UV.x;
 VERTEX.y+=.043*sin(TIME*2.1+p.x*2.)*UV.x;
}
void fragment(){
 float u=UV.x, v=UV.y;
 float ridge=.84+.16*cos(u*44.-v*11.);
 float shape=sin(3.14159*u)*(.74+.14*sin(u*21.))*(1.-.09*sin(86.*u));
 if(v>shape) discard;
 ALBEDO=COLOR.rgb*(.5+.5*u)*ridge*(.82+.42*(1.-v));
}
