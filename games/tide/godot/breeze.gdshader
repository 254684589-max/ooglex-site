shader_type spatial;
render_mode cull_disabled,unshaded;
void vertex(){
 float gust=sin(TIME*1.74+VERTEX.z*.59)+.32*sin(TIME*3.1+VERTEX.x*1.8);
 VERTEX.x+=UV.x*.096*gust;
 VERTEX.z+=UV.x*.028*gust;
}
void fragment(){
 ALBEDO=COLOR.rgb*vec3(.79,.96,1.08);
}
