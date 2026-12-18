shader_type spatial;
render_mode unshaded;
varying vec3 p;
void vertex(){
 p=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;
}
void fragment(){
 vec2 q=p.xz;
 float w=sin(q.y*5.+sin(q.x*1.9+TIME)+TIME*2.)+.52*sin(q.y*12.7+q.x*3.1-TIME*3.);
 float micro=sin(q.y*26.+3.*w+TIME*2.3);
 float glow=pow(max(0.,.5+.5*w*.64+.09*micro),6.);
 float glint=exp(-abs(abs(q.x)+w-13.)*.36);
 float lights=exp(-abs(abs(q.x)+w-19.)*.72);
 ALBEDO=vec3(.012,.061,.085)+vec3(.21,.42,.52)*glow*(.24+glint)+vec3(.81,.31,.072)*lights*glow;
}
