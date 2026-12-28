// Reflectances describe the materials in the light calculation. The
// studio sees only the direction and radiance of the resulting rays.
export const hills = `
#ifdef DESERT
uniform sampler2D shadowMap;
float shelter(){
  float elevation=p.y-eye+.40;
  vec2 projected=p.xz-elevation*sun.xz/max(.15,sun.y);
  vec2 st=.5+.5*(projected-vec2(0.,.68))/vec2(1.36,.87);
  if(any(lessThan(st,vec2(0.)))||any(greaterThan(st,vec2(1.))))return 0.;
  float v=0.;
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    float dz=texture(shadowMap,st+vec2(i,j)*.0023).r-elevation;
    v+=smoothstep(.004,.019,dz);
  }
  return v/9.;
}
vec3 desertLight(){
  vec3 light=overcast();
  vec3 sunward=direct(.1,sun.y)*max(0.,sun.y)*.31831;
  vec3 normalToSun=normalize(sun);

  if(wood){
    vec3 a=-normalize(cross(dFdx(p),dFdy(p)));
    float shade=shelter();
    float m=pigment;
    vec3 albedo;
    float tooth=texture(detail,p*.47).r+.36*texture(detail,p*1.56).r;
    float factor=.32+.51*max(.0,a.y)+.09*max(0.,-a.x);
    if(m<2.){
      vec3 grain=mix(vec3(.089,.043,.037),vec3(.42,.226,.194),texture(detail,p*.117).r);
      albedo=grain*(.24+.66*m)*(.24+.98*tooth);
    }else if(m<4.){
      float w=m-2.;
      albedo=mix(vec3(.009,.023,.013),vec3(.165,.264,.195),w*w);
      albedo*=.8+.32*tooth;
      factor+=.11;
    }else if(m<6.){
      float u=m-4.;
      albedo=vec3(.383,.001,.165)*pow(u,2.)*vec3(1.,.58,.96)+vec3(.004,.001,.003);
      factor=.47+.43*abs(a.y);
    }else if(m<8.){
      albedo=vec3(.034,.017,.015)*pow(m-5.9,2.)+.005;
    }else if(m<10.){
      albedo=vec3(.064,.013,.011)*pow(m-7.77,1.7);
    }else albedo=vec3(.81,.46,.12);
    return albedo*(light*factor*(1.-.36*shade)+.61*sunward*max(0.,dot(a,normalToSun))*(1.-shade));
  }
  vec3 a=normalize(normal);
  float grit=texture(detail,p*.0048).r+.51*texture(detail,p*.012).r;
  float fold=texture(detail,p*vec3(.0008,.00082,.00166)).r;
  vec3 rock=mix(vec3(.043,.025,.029),vec3(.215,.113,.101),fold);
  rock*=.43+.72*grit;
  float gravel=smoothstep(.51,.84,fold*.53+.47*grit)*smoothstep(3.,13.,p.y);
  vec3 sand=vec3(.66,.422,.314)*(.85+.22*fold)*(1.-.54*gravel);
  vec3 albedo=mix(rock,sand,pigment);
  albedo*=.33+.67*smoothstep(-.61,2.6,p.y);
  return albedo*(light*(.16+.68*max(.0,a.y))+.42*sunward*max(.0,dot(a,normalToSun)));
}
#endif
`;
