// Accueil : outils du graphisme et de la broderie en 3D, à grain d'impression, que l'on peut attraper. WebGL sans dépendance.
const formes = () => {
  const hero = document.querySelector('.ouverture'), cv = document.querySelector('.formes');
  const gl = cv && cv.getContext('webgl', { antialias: false, alpha: true, failIfMajorPerformanceCaveat: true });
  if (!gl) return;
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  // Chaque objet est décrit par une distance : map(p) renvoie (distance, matière). Axe y vers le bas.
  // Matières : 0 magenta, 1 rose pâle, 2 corail, 3 encre, 4 bois.
  const OBJETS = {
    crayon: `vec2 map(vec3 p){float y=p.y;p.xz=rot(p.xz,.52);vec2 a=abs(p.xz);float hx=max(a.x*.866+a.y*.5,a.y);
float cone=(length(p.xz)-(.93-y)*.36)*.94;float corps=max(max(hx-.17,cone),abs(y-.13)-.81);
vec2 r=vec2(corps-.012,y>.80?3.:(cone>hx-.172?4.:0.));
r=u2(r,vec2(cyl(p.xzy-vec3(0.,0.,-.74),.178,.075)-.012+.008*sin(y*110.),1.));r=u2(r,vec2(cyl(p.xzy-vec3(0.,0.,-.88),.13,.045)-.05,2.));return r;}`,
    curseur: `vec2 map(vec3 p){vec2 q=p.xy;q=rot(q,.0);vec2 v[7];v[0]=vec2(-.50,-.86);v[1]=vec2(-.50,.56);v[2]=vec2(-.17,.26);v[3]=vec2(.05,.80);v[4]=vec2(.30,.70);v[5]=vec2(.08,.17);v[6]=vec2(.52,.14);
float d=dot(q-v[0],q-v[0]),s=1.;vec2 b=v[6];for(int i=0;i<7;i++){vec2 a=v[i];vec2 e=b-a,w=q-a;vec2 k=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(k,k));
bool c1=q.y>=a.y,c2=q.y<b.y,c3=e.x*w.y>e.y*w.x;if((c1&&c2&&c3)||(!c1&&!c2&&!c3))s=-s;b=a;}
float f=s*sqrt(d);vec2 w=vec2(f,abs(p.z)-.13);return vec2(min(max(w.x,w.y),0.)+length(max(w,0.))-.07,3.);}`,
    bobine: `vec2 map(vec3 p){float r=length(p.xz),a=atan(p.z,p.x);float trou=.15-r;
float fil=max(r-(.50-.05*p.y*p.y)-.017*sin(p.y*62.+a),abs(p.y)-.60);
float j=cyl(p.xzy-vec3(0.,0.,.70),.60,.05)-.04;j=min(j,cyl(p.xzy-vec3(0.,0.,-.70),.60,.05)-.04);
j=max(j,trou);return u2(vec2(max(fil,trou)*.8,0.),vec2(j,2.));}`,
    tambour: `vec2 map(vec3 p){float r=length(p.xy);vec2 o=abs(vec2(r-.80,p.z))-vec2(.035,.10);float c=min(max(o.x,o.y),0.)+length(max(o,0.))-.025;
o=abs(vec2(r-.70,p.z-.015))-vec2(.02,.10);c=min(c,min(max(o.x,o.y),0.)+length(max(o,0.))-.02);
vec3 v=p-vec3(0.,-.93,0.);float vis=min(length(max(abs(v)-vec3(.10,.05,.07),0.))-.02,cyl(v.yzx,.035,.21)-.01);c=min(c,vis);
float a=atan(p.y,p.x),pet=.36+.13*cos(a*5.);bool br=r<pet;float m=br?(r<.12?2.:0.):1.;
float pts=br?.012*sin((r<.12?p.x+p.y:r*cos(a*5.)+r*2.)*70.):.004*sin(p.x*90.)*sin(p.y*90.);
float t=max(abs(p.z)-.012-(br?.022:0.),r-.70)-pts;return u2(vec2(c,4.),vec2(t*.6,m));}`,
    bouton: `vec2 map(vec3 p){float r=length(p.xy);float d=cyl(p,.78,.07)-.07;vec2 q=vec2(r-.74,p.z);d=smin(d,length(q)-.17,.08);
vec2 h=abs(p.xy)-.19;d=max(d,.115-length(h));return vec2(d*.9,1.);}`,
  };
  const VS = `attribute vec2 p;uniform vec4 q;uniform vec2 s;varying vec2 v;void main(){v=p*1.12;vec2 c=(q.xy+v*q.w)/s*2.-1.;gl_Position=vec4(c.x,-c.y,0.,1.);}`;
  const FS = (map) => `precision highp float;varying vec2 v;uniform mat3 m;uniform float g,px;
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
vec2 u2(vec2 a,vec2 b){return a.x<b.x?a:b;}
float cyl(vec3 p,float r,float h){vec2 d=vec2(length(p.xy)-r,abs(p.z)-h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
${map}
float h(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
void main(){vec3 o=vec3(v,1.25)*m,d=vec3(0.,0.,-1.)*m;float t=0.,mn=9.,tm=0.;
for(int i=0;i<72;i++){float k=map(o+d*t).x;if(k<mn){mn=k;tm=t;}if(k<.0015||t>2.5)break;t+=k*.92;}
float al=1.-smoothstep(.3*px,1.3*px,mn);if(al<=0.)discard;
vec3 p=o+d*tm;vec2 e=vec2(.004,0.);vec3 n=normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));n=m*n;
float c=map(p).y;vec3 A,B,C;
if(c<.5){A=vec3(1.,.60,.78);B=vec3(.87,0.,.43);C=vec3(.37,0.,.19);}
else if(c<1.5){A=vec3(1.,.94,.97);B=vec3(1.,.66,.81);C=vec3(.86,.10,.48);}
else if(c<2.5){A=vec3(1.,.82,.72);B=vec3(1.,.40,.47);C=vec3(.68,0.,.33);}
else if(c<3.5){A=vec3(.62,.56,.62);B=vec3(.17,.14,.18);C=vec3(.05,.03,.06);}
else{A=vec3(1.,.92,.82);B=vec3(.95,.72,.53);C=vec3(.66,.33,.24);}
vec2 k=floor(gl_FragCoord.xy/g);float r=h(k),r2=h(k+71.);vec3 L=vec3(-.545,-.694,.47);
float l=dot(n,L)*.5+.5;l=l*.84+.16*(n.z*.5+.5)-v.y*.09+pow(1.-max(n.z,0.),2.6)*.12;
float ao=clamp(map(p+n*m*.12).x/.12,0.,1.);l*=.62+.38*ao;
float f=(r-.5)*.5;vec3 q=mix(C,B,smoothstep(.20,.66,l+f*.8));q=mix(q,A,smoothstep(.68,1.,l+f));q+=(r2-.5)*.06;
gl_FragColor=vec4(clamp(q,0.,1.)*al,al);}`;
  const vs = sh(gl.VERTEX_SHADER, VS), prog = {};
  for (const k in OBJETS) { const p = gl.createProgram(); gl.attachShader(p, vs); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS(OBJETS[k]))); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(k + gl.getProgramInfoLog(p)); prog[k] = { p, ...Object.fromEntries(['m', 'q', 's', 'g', 'px'].map((n) => [n, gl.getUniformLocation(p, n)])) }; }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  // k : profondeur (vitesse au défilement) ; r : pose de repos ; z : zone où l'on peut l'attraper (part du rayon)
  const F = [
    { t: 'crayon', k: .42, r: [-.35, .3, .62], z: .62 }, { t: 'curseur', k: .56, r: [.28, -.5, -.12], z: .8 }, { t: 'bobine', k: .48, r: [.5, .2, .34], z: .85 },
    { t: 'tambour', k: .62, r: [.3, .42, -.2], z: .9 }, { t: 'bouton', k: .68, r: [-.45, -.5, .3], z: .9 },
  ].map((f) => ({ ...f, x: 0, y: 0, vx: 0, vy: 0, a: f.r.slice(), va: [0, 0, 0] }));

  let W = 0, H = 0, haut = 0, fin = 0, dpr = 1, premier = true, qual = 1, lent = 0;
  function placer() {
    const o = hero.getBoundingClientRect(), q = (s) => { const r = hero.querySelector(s).getBoundingClientRect(); return { l: r.left - o.left, t: r.top - o.top, b: r.bottom - o.top }; };
    W = o.width; H = cv.clientHeight; haut = o.top + scrollY; dpr = Math.min(devicePixelRatio || 1, 2) * qual; cv.width = W * dpr; cv.height = H * dpr; gl.viewport(0, 0, cv.width, cv.height);
    const h1 = q('h1'), p = q('.txt > p'), bt = q('.txt .btn'), t = q('.trio'), c = hero.querySelectorAll('.trio img')[0].getBoundingClientRect(), ct = c.top - o.top;
    let P;
    if (W < 1000) { const e = bt.l, y = (bt.t + t.t) / 2, R = Math.min(e * .5, 92); P = [[e * .36, y - R * .1, R * 1.05], [e * .84, t.t - R * .3, R * .42], [W - e * .4, y - 2, R * .86], [W - R * .34, Math.max(R * .56, h1.t - R * .62), R * .5], [W - e * .9, t.t - R * .22, R * .36]]; }
    else { const g = Math.max(0, (W - 1360) / 2), v = p.l - g, y = p.t - 6, m = ct - y, R = Math.min(m * .42, v * .36, 150);
      P = [[g + v * .33, ct - R * .78, R * 1.12], [g + v * .82, y + R * .62, R * .46], [W - g - v * .36, y + m * .42, R], [W - g - v * .86, t.t - R * .26, R * .6], [W - g - v * .02, ct - R * .2, R * .42]]; }
    F.forEach((f, i) => { [f.hx, f.hy, f.R] = P[i]; f.p = calme ? 0 : f.k * (W < 1000 ? .8 : 1); if (premier) { f.x = f.hx; f.y = f.hy + (calme ? 0 : 70 + i * 26); } });
    fin = Math.max(...F.map((f) => (haut + f.hy + f.R) / (1 - f.p))) + 300; // au-delà, plus aucun objet à l'écran
    premier = false;
  }
  let def = scrollY, dec = 0; // défilement lissé, puis son écart à chaque image
  const m = { x: -9999, y: -9999, vx: 0, vy: 0, px: 0, py: 0, cx: 0, cy: 0 }; let pris = null;
  const loc = (e) => { const o = hero.getBoundingClientRect(); return [e.clientX - o.left, e.clientY - o.top]; };
  const sous = (x, y) => F.find((f) => Math.hypot(f.x - x, f.y + def * f.p - y) < f.R * f.z);
  const libre = (e) => e.target.matches?.('main, section, .txt, .txt :not(.btn), .tt, .deux');
  addEventListener('pointermove', (e) => { const [x, y] = loc(e); if (m.x > -999) { m.vx = x - m.x; m.vy = y - m.y; } m.x = x; m.y = y; m.cx = e.clientX / innerWidth - .5; m.cy = e.clientY / innerHeight - .5; if (e.pointerType === 'mouse') document.body.style.cursor = pris ? 'grabbing' : libre(e) && sous(x, y) ? 'grab' : ''; }, { passive: true });
  addEventListener('pointerdown', (e) => { const [x, y] = loc(e), f = libre(e) && sous(x, y); if (!f) return; if (e.pointerType === 'mouse') { pris = f; document.body.style.userSelect = 'none'; e.preventDefault(); } else { f.vy -= 9; f.va[0] += .12; f.va[1] += .16; } });
  const lacher = () => { pris = null; document.body.style.userSelect = ''; document.body.style.cursor = ''; }; addEventListener('pointerup', lacher); addEventListener('pointercancel', lacher);
  document.addEventListener('pointerleave', () => { m.x = m.y = -9999; });

  const borne = (v) => Math.max(-20, Math.min(20, v));
  function bouger(t) {
    dec = (scrollY - def) * .16; def += dec; m.px += (m.cx - m.px) * .035; m.py += (m.cy - m.py) * .035; const elan = Math.max(-14, Math.min(14, dec));
    F.forEach((f, i) => {
      const flot = Math.min(10, f.R * .1), ecart = Math.min(1, def / (innerHeight * .9)), bord = f.hx < W / 2 ? f.R * .3 : W - f.R * .3, tx = f.hx + (bord - f.hx) * ecart + Math.cos(t * .5 + i * 2) * flot * .6 - m.px * f.R * .2, ty = f.hy + Math.sin(t * .7 + i * 1.7) * flot - m.py * f.R * .14;
      if (f === pris) { f.vx = (m.x - f.x) * .2; f.vy = (m.y - def * f.p - f.y) * .2; }
      else {
        f.vx = (f.vx + (tx - f.x) * .012) * .93; f.vy = (f.vy + (ty - f.y) * .012) * .93;
        const dx = f.x - m.x, dy = f.y + def * f.p - m.y, d = Math.hypot(dx, dy) || 1, z = f.R * 1.25;
        if (d < z && !pris) { const k = (1 - d / z) * .16; f.vx += dx / d * k + borne(m.vx) * .008; f.vy += dy / d * k + borne(m.vy) * .008; f.va[1] += borne(m.vx) * .0003; f.va[0] += borne(m.vy) * .0003; }
      }
      // le défilement les bouscule un peu
      f.vy -= elan * f.k * .12; f.va[0] += elan * .0003; f.va[2] += elan * (i % 2 ? .00022 : -.00022);
      f.va[1] += f.vx * .0005; f.va[0] += f.vy * .0005;
      for (let k = 0; k < 3; k++) { f.va[k] *= .95; f.a[k] += f.va[k]; }
      f.va[0] += (f.r[0] - f.a[0]) * .0022; f.va[1] += (f.r[1] + Math.sin(t * .45 + i * 2.1) * .28 - f.a[1]) * .0022; f.va[2] += (f.r[2] + Math.sin(t * .6 + i) * .12 - f.a[2]) * .0022 + f.vx * .0006;
    });
    for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) { const a = F[i], b = F[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, z = (a.R * a.z + b.R * b.z) - d; if (z > 0) { const k = z * .06; if (a !== pris) { a.vx -= dx / d * k; a.vy -= dy / d * k; } if (b !== pris) { b.vx += dx / d * k; b.vy += dy / d * k; } } }
    F.forEach((f) => { if (f !== pris) { f.vx = Math.max(-9, Math.min(9, f.vx)); f.vy = Math.max(-9, Math.min(9, f.vy)); } f.x += f.vx; f.y += f.vy; }); m.vx *= .8; m.vy *= .8;
  }
  function dessiner() {
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    for (const f of F) {
      const o = prog[f.t]; gl.useProgram(o.p); gl.uniform2f(o.s, W, H); gl.uniform1f(o.g, Math.max(1, dpr * .9)); gl.uniform1f(o.px, 1 / (f.R * dpr));
      const [x, y, z] = [f.a[0] + m.py * .3, f.a[1] + m.px * .45, f.a[2]], a = Math.cos(x), b = Math.sin(x), c = Math.cos(y), d = Math.sin(y), e = Math.cos(z), g = Math.sin(z);
      gl.uniformMatrix3fv(o.m, false, [c * e, a * g + b * d * e, b * g - a * d * e, -c * g, a * e - b * d * g, b * e + a * d * g, d, -b * c, a * c]);
      gl.uniform4f(o.q, f.x, f.y + def * f.p + haut - scrollY, 0, f.R); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  }
  let id = 0, avant = 0;
  const boucle = (t) => { id = 0; if (document.hidden) return; if (t - avant > 12) {
    // appareil lent : on baisse la finesse du dessin
    if (t - avant < 200) lent = t - avant > 30 ? lent + 1 : Math.max(0, lent - .5);
    if (lent > 20 && qual > .4) { qual *= .7; lent = 0; placer(); }
    avant = t; bouger(t / 1000); dessiner(); } if (scrollY < fin || def < fin - 100) id = requestAnimationFrame(boucle); };
  const lancer = () => { if (!W) return; if (calme) { F.forEach((f) => { f.x = f.hx; f.y = f.hy; }); dessiner(); } else if (!id) id = requestAnimationFrame(boucle); };
  const pret = () => { placer(); lancer(); cv.style.opacity = 1; };
  document.fonts.ready.then(pret);
  let att; new ResizeObserver(() => { clearTimeout(att); att = setTimeout(pret, 120); }).observe(hero);
  addEventListener('scroll', () => { if (calme || scrollY < fin) lancer(); }, { passive: true });
  addEventListener('resize', () => { if (cv.clientHeight !== H) { clearTimeout(att); att = setTimeout(pret, 120); } });
  document.addEventListener('visibilitychange', lancer);
};
// Après le chargement, pour ne pas retarder l'affichage de la page
const apres = () => (window.requestIdleCallback || setTimeout)(formes);
if (document.readyState === 'complete') apres(); else addEventListener('load', apres);
