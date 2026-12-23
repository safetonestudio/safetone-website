(() => {
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const LUEUR = `precision highp float;uniform vec2 r;uniform float t;uniform vec2 m;uniform float s;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float a=.5,v=0.;for(int i=0;i<5;i++){v+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}
  void main(){vec2 u=gl_FragCoord.xy/r;vec2 p=(gl_FragCoord.xy-.5*r)/r.y;p.x-=m.x*.06;
    vec2 q=vec2(fb(p*1.6+t*.05),fb(p*1.6-t*.04+4.));float w=fb(p*vec2(1.2,2.4)+q*1.7+vec2(0.,-t*.07));
    float d=length(vec2(p.x*.62,(p.y+.30-m.y*.03)*1.25));
    float g=exp(-d*d*7.5)*(.45+1.15*w);
    float ray=pow(max(0.,1.-abs(p.x+(w-.5)*.35)*1.5),3.)*smoothstep(.62,-.2,p.y)*.34*w;
    float e=g+ray;
    vec3 c=mix(vec3(.031,.035,.043),vec3(.62,.12,.015),smoothstep(.04,.42,e));
    c=mix(c,vec3(1.,.36,.06),smoothstep(.34,.78,e));c=mix(c,vec3(1.,.79,.52),smoothstep(.78,1.25,e));
    c=mix(c,vec3(.031,.035,.043),smoothstep(.14,.0,u.y));
    c+=(h(gl_FragCoord.xy+fract(t))-.5)*.028;gl_FragColor=vec4(c,1.);}`;
  const BRIQUES = `precision highp float;uniform vec2 r;uniform float t;uniform vec2 m;uniform float s;
  float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
  vec2 cel;
  float map(vec3 p){float y=p.y/1.;float j=floor(y+.5);float x=p.x/2.1+mod(j,2.)*.5;float i=floor(x+.5);cel=vec2(i,j);
    float a=h(cel);float z=.55*sin(t*.45+a*6.283+i*.35)*smoothstep(.25,1.,a)+.12*sin(t*.3+j);
    vec3 q=vec3((x-i)*2.1,(y-j),p.z-z);vec3 b=abs(q)-vec3(.905,.38,.62);return length(max(b,0.))+min(max(b.x,max(b.y,b.z)),0.)-.075;}
  vec3 nor(vec3 p){vec2 e=vec2(.0015,0);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}
  vec3 env(vec3 d){float a=smoothstep(.55,.95,d.y+.25*d.x),b=smoothstep(.72,.99,-d.x*.8+d.y*.2);vec3 c=vec3(.02,.022,.028);c+=vec3(1.05,1.,.95)*a*.75;c+=vec3(1.,.33,.05)*b*1.5;c+=vec3(.9,.28,.04)*smoothstep(.2,.9,-d.y)*.35;return c;}
  vec3 vue(vec2 fc){vec2 u=(fc-.5*r)/r.y;float an=.62+m.x*.12;vec3 ro=vec3(sin(an)*6.4,1.+m.y*.5,cos(an)*6.4)+vec3(1.5,0.,0.);vec3 ta=vec3(1.1,.1,0.);
    vec3 f=normalize(ta-ro),R=normalize(cross(f,vec3(0,1,0))),U=cross(R,f);vec3 d=normalize(f*1.55+R*u.x+U*u.y);
    float k=0.;float gl=0.;bool hit=false;for(int i=0;i<110;i++){vec3 p=ro+d*k;float e=map(p);if(e<.002){hit=true;break;}gl+=.0035/(.02+e*e*9.);k+=e*.7;if(p.z<-1.4||k>26.)break;}
    vec3 c=vec3(1.,.34,.05)*1.25;
    if(hit){vec3 p=ro+d*k;map(p);vec2 id=cel;vec3 n=nor(p);vec3 rf=reflect(d,n);float fr=pow(1.-max(0.,dot(-d,n)),4.);
      float o=step(.84,h(id+7.));vec3 base=mix(vec3(.075,.08,.095),vec3(1.,.30,.04),o);
      float df=max(0.,dot(n,normalize(vec3(.3,.8,.6))));c=base*(.35+df*1.3)+env(rf)*(.38+.62*fr);
      c+=vec3(1.,.32,.04)*smoothstep(.55,-.7,p.z)*1.35;}
    c*=mix(.3,1.15,smoothstep(-.75,.1,u.x));
    c=c/(1.+c*.35);return pow(c,vec3(.86));}
  void main(){vec3 c=.5*(vue(gl_FragCoord.xy+vec2(.25,-.25))+vue(gl_FragCoord.xy+vec2(-.25,.25)));gl_FragColor=vec4(c+(h(gl_FragCoord.xy)-.5)*.015,1.);}`;

  const souris = { x: 0, y: 0 };
  addEventListener("pointermove", (e) => { souris.x = e.clientX / innerWidth * 2 - 1; souris.y = 1 - e.clientY / innerHeight * 2; }, { passive: true });

  const allumer = (canvas, code, echelle) => {
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, powerPreference: "high-performance" });
    if (!gl) return;
    const sh = (type, src) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, code));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return;
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, "a"); gl.vertexAttribPointer(gl.getAttribLocation(p, "a"), 2, gl.FLOAT, false, 0, 0);
    const U = (n) => gl.getUniformLocation(p, n), r = U("r"), t = U("t"), m = U("m");
    let e = echelle, visible = false, image = 0, mx = 0, my = 0, lent = 0, avant = 0;
    const taille = () => { canvas.width = Math.max(2, Math.round(canvas.clientWidth * e)); canvas.height = Math.max(2, Math.round(canvas.clientHeight * e)); gl.viewport(0, 0, canvas.width, canvas.height); };
    const dessiner = (ms) => {
      image = 0;
      const ecart = ms - avant; avant = ms;
      if (ecart > 34 && ecart < 200) lent++; else lent = Math.max(0, lent - 1);
      if (lent > 24 && e > .3) { e *= .7; lent = 0; taille(); }
      mx += (souris.x - mx) * .05; my += (souris.y - my) * .05;
      gl.uniform2f(r, canvas.width, canvas.height); gl.uniform1f(t, calme ? 6 : ms / 1000 + 6); gl.uniform2f(m, mx, my);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (visible && !calme && !document.hidden) image = requestAnimationFrame(dessiner);
    };
    const relancer = () => { if (visible && !image) image = requestAnimationFrame(dessiner); };
    taille();
    new ResizeObserver(() => { taille(); relancer(); }).observe(canvas);
    new IntersectionObserver((l) => { visible = l[l.length - 1].isIntersecting; relancer(); }).observe(canvas);
    document.addEventListener("visibilitychange", relancer);
    canvas.classList.add("pret");
  };
  allumer(document.querySelector(".lueur"), LUEUR, .6);
  allumer(document.querySelector(".briques"), BRIQUES, innerWidth < 800 ? .7 : .75);
})();
