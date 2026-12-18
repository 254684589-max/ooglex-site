shader_type spatial;
uniform sampler2D stone:source_color,filter_linear_mipmap_anisotropic,repeat_enable;
uniform sampler2D relief:hint_normal,filter_linear_mipmap,repeat_enable;
uniform sampler2D rough:filter_linear_mipmap,repeat_enable;
uniform sampler2D grain:filter_linear_mipmap,repeat_enable;
uniform bool economy=false;
varying vec3 wp;
void vertex(){
 wp=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;
 TANGENT=vec3(1.,0.,0.);
 BINORMAL=vec3(0.,0.,-1.);
}
void fragment(){
 vec2 p=wp.xz;
 vec2 u=p*vec2(.148,-.148);
 vec3 tex=texture(stone,u).rgb;
 vec2 n=texture(relief,u).rg*2.-1.;
 float r=texture(rough,u).r;
 float stain=texture(grain,p*.067).r;
 float grit=texture(grain,p*.36).r;
 float edge=smoothstep(2.9,4.7,abs(p.x)+.5*stain);
 float moss=edge*smoothstep(.44,.62,stain+.23*(grit-.5));
 float pool=smoothstep(.49,.62,stain+.22*(.55-r)+.12*(grit-.5));
 vec2 ripple=vec2(0.);
 if(!economy){
  vec2 cell=p*1.84;
  float seed=fract(sin(dot(floor(cell),vec2(13.71,81.37)))*371.72);
  float t=fract(seed*21.+TIME*1.26);
  vec2 delta=fract(cell)-.5+.22*vec2(seed-.5,fract(seed*3.11)-.5);
  float wave=(length(delta)-t*.38);
  ripple=delta*exp(-abs(wave)*23.)*cos(wave*89.)*(1.-t)*.57;
 }
 vec2 perturb=n*(.52-.43*pool)+ripple;
 vec3 v=normalize(CAMERA_POSITION_WORLD-wp);
 float fres=pow(1.-abs(v.y),3.);
 // Approximate the reflected row of lanterns across the wet deck.
 vec2 hit=p-v.xz*(2.56/max(.08,v.y))+perturb*.95+vec2(grit-.5)*.31;
 float dx=abs(abs(hit.x)-4.02);
 float dz=abs(mod(hit.y+16.,6.)-3.);
 float lamp=exp(-dx*2.8-dz*.96);
 float sky=exp(-abs(hit.x)*.26);
 float wet=(.21+pool*.79)*(.38+.62*fres);
 vec3 sheen=vec3(.105,.195,.26)*(.18+.82*sky)+vec3(1.,.235,.045)*lamp*1.65;
 ALBEDO=mix(tex*vec3(.29,.33,.36)*(.64+.52*stain),vec3(.055,.096,.046)*(.55+grit),moss)*(1.-.36*pool);
 ROUGHNESS=clamp(.18+.52*r-.26*pool+.23*moss,.13,.82);
 NORMAL_MAP=vec3(perturb*.5+.5,1.);
 EMISSION=sheen*wet+length(ripple)*vec3(.26,.4,.49);
}
