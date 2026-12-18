shader_type spatial;
uniform sampler2D stone:source_color,filter_linear_mipmap_anisotropic,repeat_enable;
varying vec3 wp;
void vertex(){wp=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;}
void fragment(){
 vec2 u=wp.xz*.21;
 vec3 tex=texture(stone,u).rgb;
 float noise=tex.r-.22;
 vec2 cell=wp.xz*2.36;
 float seed=fract(sin(dot(floor(cell),vec2(13.71,81.37)))*371.72);
 float phase=fract(seed*21.+TIME*1.64);
 vec2 delta=fract(cell)-.5+.22*vec2(seed-.5,fract(seed*3.11)-.5);
 float ring=1.-smoothstep(.0,.056,abs(length(delta)-phase*.36));
 ring*=1.-phase;
 vec2 p=wp.xz+vec2(noise*.8,noise*.58);
 float dist=length(vec2(abs(p.x)-4.,mod(p.y+16.,6.)-3.)*vec2(1.7,.49));
 vec3 v=normalize(CAMERA_POSITION_WORLD-wp);
 float glint=pow(1.-abs(v.y),4.);
 float puddle=smoothstep(.12,.28,texture(stone,wp.xz*.042).g);
 ALBEDO=tex*vec3(.28,.39,.48);
 ROUGHNESS=clamp(.49+noise-.11*puddle,.255,.72);
 NORMAL_MAP=normalize(vec3(dFdx(noise)*.58,dFdy(noise)*.58,1.))*.5+.5;
 EMISSION=(vec3(.11,.22,.28)*glint+vec3(.96,.29,.065)*exp(-dist*1.55))*(.22+1.9*tex.r)+vec3(.15,.235,.28)*ring*puddle;
}
