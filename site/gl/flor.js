// Reflectances describe the materials in the light calculation. The
// studio sees only the direction and radiance of the resulting rays.
export const hills = `
#ifdef DESERT
uniform sampler2D shadowMap, overhead;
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
// Elevation of the highest rock or leaf in six bearings at two
// distances. A skyline at elevation theta screens sin²(theta) of
// the diffuse sky irradiance on a horizontal receiver.
float screening(vec2 d,float elevation){
  vec2 st=.5+.5*(p.xz+d-vec2(0.,.68))/vec2(1.36,.87);
  float h=max(0.,texture(overhead,st).r-elevation-.003);
  return h*h/(h*h+dot(d,d));
}
float coveredSky(){
  float z=p.y-eye+.40;
  float cover=0.;
  for(int i=0;i<6;i++){
    vec2 d=vec2(cos(float(i)*1.0472),sin(float(i)*1.0472));
    cover+=max(screening(.013*d,z),screening(.047*d,z));
  }
  return cover/6.;
}
vec3 desertLight(){
  vec3 light=overcast();
  float beam=sunFraction(p);
  vec3 sunward=direct(max(.0,p.y*.001),sun.y)*max(0.,sun.y)*.31831;
  light+=.28*(1.-beam)*sunward;
  sunward*=beam;
  vec3 normalToSun=normalize(sun);

  if(wood){
    vec3 a=-normalize(cross(dFdx(p),dFdy(p)));
    float shade=shelter();
    float m=pigment;
    vec3 albedo;
    float tooth=texture(detail,p*.47).r+.36*texture(detail,p*1.56).r;
    float factor=.32+.51*max(.0,a.y)+.09*max(0.,-a.x);
    if(m<2.){
      vec2 q=mat2(.87,.49,-.49,.87)*p.xz;
      vec3 grain=mix(vec3(.089,.043,.037),vec3(.42,.226,.194),texture(detail,vec3(q,p.y)*.168).r);
      albedo=grain*(.24+.66*m)*(.24+.98*tooth);
    }else if(m<4.){
      float w=m-2.;
      albedo=mix(vec3(.009,.023,.013),vec3(.165,.264,.195),w*w);
      albedo*=.8+.32*tooth;
      factor+=.11;
    }else if(m<6.){
      float u=m-4.;
      // Give the back of the fold more diffuse reflectance than
      // the throat. Bound the reflectance even at the bud seam.
      albedo=vec3(.383,.00058,.1584)*u*u+vec3(.004,.001,.003);
      if(gl_FrontFacing)
        albedo+=vec3(.061,.013,.019)*exp(-3.*u);
      albedo=min(vec3(1.),albedo);
      factor=.47+.43*abs(a.y);
    }else if(m<8.){
      albedo=vec3(.034,.017,.015)*pow(m-5.9,2.)+.005;
    }else if(m<10.){
      albedo=vec3(.064,.013,.011)*pow(m-7.77,1.7);
    }else albedo=vec3(.81,.46,.12);
    // Approximate the first return of diffuse light from red stone.
    vec3 fill=light*((factor+.042)*(1.-.72*coveredSky())+vec3(.061,.029,.018)*max(0.,1.-a.y));
    return albedo*(fill+.61*sunward*max(0.,dot(a,normalToSun))*(1.-shade));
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
