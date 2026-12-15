#version 330
in vec3 position;
in vec3 tint;
in vec3 bc;
out vec3 triangle;
out vec3 paperTone;
void main(){
    vec3 p=position;
    float w=1.+p.z*.113;
    gl_Position=vec4(p.xy*.509,p.z*.312,w);
    triangle=bc;
    paperTone=tint;
}
