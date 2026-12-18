shader_type spatial;
render_mode unshaded;
uniform sampler2D grain:repeat_enable,filter_linear_mipmap;
varying vec3 p;
void vertex(){p=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;}
void fragment(){
 vec2 q=p.xz;
 float a=texture(grain,q*vec2(.084,.36)+TIME*vec2(.022,.08)).r;
 float b=texture(grain,q*vec2(.25,.82)-TIME*vec2(.032,.063)).r;
 float wave=(a-.5)*1.4+(b-.5)*.65;
 vec3 v=normalize(CAMERA_POSITION_WORLD-p);
 float fres=pow(1.-abs(v.y),3.);
 float city=exp(-abs(abs(q.x)+wave*7.-19.)*.45);
 float beam=exp(-abs(v.x+.22+wave*.32)*14.);
 float foam=(1.-smoothstep(.0,.85,abs(abs(q.x)-5.+wave)))*(1.-smoothstep(.52,2.2,abs(mod(q.y,12.)-2.)));
 ALBEDO=vec3(.008,.044,.054)+vec3(.082,.155,.195)*(fres+.22+wave)+smoothstep(.08,.39,wave)*(vec3(.54,.69,.76)*beam+vec3(.92,.26,.038)*city)+foam*b*.39;
}
