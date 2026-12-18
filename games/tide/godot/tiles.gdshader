shader_type spatial;
render_mode cull_disabled;
uniform sampler2D grain:repeat_enable,filter_linear_mipmap;
uniform sampler2D wear:filter_linear_mipmap,repeat_enable;
varying vec3 p;
varying vec3 local;
void vertex(){local=VERTEX;p=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;}
void fragment(){
 float w=texture(wear,p.xz*.29).r;
 float stain=texture(grain,p.xz*.34).r;
 float patina=smoothstep(.52,.67,stain+.29*(w-.5));
 float row=fract(max(abs(local.x),abs(local.z)) * 3.75);
 float overlap=.68+.32*smoothstep(.0,.18,row);
 ALBEDO=mix(vec3(.038,.075,.098),vec3(.084,.121,.059),patina)*overlap*(.56+w*.65);
 ROUGHNESS=.23+.38*w+.19*patina;
}
