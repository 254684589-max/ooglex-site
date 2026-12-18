shader_type sky;
uniform sampler2D grain:repeat_enable,filter_linear_mipmap;
void sky(){
 vec3 d=EYEDIR;
 vec2 uv=d.xz/(max(.0,d.y)+.14)*.155;
 float c=texture(grain,uv).r*.72+texture(grain,uv*3.26).r*.28;
 float dist=distance(d,normalize(vec3(.234,.226,-1.)));
 float veil=smoothstep(.34,.71,c);
 vec3 col=mix(vec3(.15,.265,.33),vec3(.008,.019,.05),smoothstep(.01,.52,d.y));
 col*=1.21-.91*veil;
 col+=vec3(.43,.58,.65)*exp(-dist*7.)*(1.-.83*veil);
 col+=vec3(1.,.92,.72)*(1.-smoothstep(.042,.044,dist))*(1.-.68*veil);
 COLOR=col;
}
