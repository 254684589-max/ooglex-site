shader_type spatial;
render_mode unshaded,cull_disabled;
void fragment(){
	float t=UV.y;
	float paper=0.5+0.5*sin(UV.x*94.25);
	float core=pow(max(0.,sin(t*3.14159)),1.4);
	float ribs=1.-.23*smoothstep(.76,.98,cos(t*62.83));
	vec3 silk=mix(vec3(.62,.042,.014),vec3(1.,.37,.035),core);
	ALBEDO=(silk+.46*vec3(1.,.62,.17)*core*core)*ribs*(.84+.16*paper)*(.95+.05*sin(TIME*4.));
}
