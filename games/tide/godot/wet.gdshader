shader_type spatial;
uniform sampler2D stone:source_color,filter_linear_mipmap_anisotropic,repeat_enable;
varying vec3 wp;
void vertex(){wp=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;}
void fragment(){
 vec2 u=wp.xz*.21;
 vec3 tex=texture(stone,u).rgb;
 float noise=tex.r-.22;
 vec2 p=wp.xz+vec2(noise*.8,noise*.58);
 float dist=length(vec2(abs(p.x)-4.,mod(p.y+16.,6.)-3.)*vec2(1.7,.49));
 vec3 v=normalize(CAMERA_POSITION_WORLD-wp);
 float glint=pow(1.-abs(v.y),4.);
 ALBEDO=tex*vec3(.32,.42,.49);
 ROUGHNESS=clamp(.43+noise,.29,.7);
 NORMAL_MAP=normalize(vec3(dFdx(noise)*.58,dFdy(noise)*.58,1.))*.5+.5;
 EMISSION=(vec3(.11,.22,.28)*glint+vec3(.96,.29,.065)*exp(-dist*1.55))*(.22+1.9*tex.r);
}
