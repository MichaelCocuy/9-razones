/* =====================================================
   EL MOTOR: WebGL 2 sin librerías.
   Miles de puntos viajan de una escultura a otra; encima va el resplandor (bloom).
   ===================================================== */
function crearEscena(lienzo, calma) {
  const gl = lienzo.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const hdr = gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float");
  const N = Math.min(innerWidth, innerHeight) < 700 ? 42000 : 60000;
  let dibujados = N, calidad = 1;

  const VS = `#version 300 es
  precision highp float;
  layout(location=0) in vec4 a; layout(location=1) in vec4 ca;
  layout(location=2) in vec4 b; layout(location=3) in vec4 cb;
  layout(location=4) in vec4 s;
  uniform float t, mezcla, junta, espejo, px, dpr, viaje, brillo, latido, calmo;
  uniform vec2 pantalla, centro, giro; uniform vec3 dedo;
  out vec3 color;
  mat2 rot(float g){ float c=cos(g), n=sin(g); return mat2(c,-n,n,c); }
  vec3 mover(vec3 p, float k, inout float luz){
    if (k<.5) return p;
    if (k<1.5) { float u=fract(s.x+t*.13); p.y+=(u-.5)*.3; p.x+=sin(t*.9+p.y*5.+s.y)*.05*(.4+u); luz*=sin(u*3.1416); return p; }
    if (k<2.5) { p.y+=sin(t*.8)*.03; return p; }
    if (k<3.5) { float f=sin(t*1.5)*.34-.1; float x=abs(p.x); p.z+=sin(f*x*1.3)*x*.95; p.x*=1.-.16*abs(f)*x; p.y+=f*.1*x; return p; }
    if (k<4.5) { float l=sign(p.x); vec2 o=vec2(l*.19,-.76); p.xy=rot(l*sin(t*5.2+l*.9)*.24)*(p.xy-o)+o; p.y+=max(0.,sin(t*5.2+l*1.57))*.05; return p; }
    if (k<5.5) { float c=fract(t*.21); float g=smoothstep(.9,.94,c)-smoothstep(.95,1.,c); p.y=mix(p.y,-.1+p.y*.06,g); return p; }
    if (k<6.5) { p.xz=rot(t*.22/(.35+length(p.xz)))*p.xz; return p; }
    if (k<7.5) { p.y=mod(p.y+1.2-t*(.12+s.y*.12),2.8)-1.2; p.x+=sin(t*.7+s.x*40.)*.07; return p; }
    luz*=.45+.9*pow(.5+.5*sin(t*(1.2+s.y*2.6)+s.x*60.),2.); return p;
  }
  void main(){
    float la=1., lb=1.;
    vec3 pa=mover(a.xyz,ca.w,la), pb=mover(b.xyz,cb.w,lb);
    // la figura entera respira; la galaxia se inclina para verse de frente
    if (ca.w>5.5&&ca.w<6.5) { pa.yz=rot(-.62)*pa.yz; } if (cb.w>5.5&&cb.w<6.5) { pb.yz=rot(-.62)*pb.yz; }
    vec3 azar=normalize(s.xyz*2.-1.+.001);
    // mantener el dedo: todo se enrolla hacia un núcleo
    float j=smoothstep(0.,1.,clamp(junta*1.5-s.w*.5,0.,1.));
    vec3 nucleo=azar*(.05+.13*s.w)*(1.+.12*sin(t*30.+s.x*50.));
    vec3 espiral=pa; espiral.xz=rot(j*(3.+s.y*3.))*espiral.xz; espiral+=azar*.012*junta*sin(t*40.+s.x*90.);
    pa=mix(espiral,nucleo,j);
    float m=smoothstep(0.,1.,clamp(mezcla*1.55-s.w*.55,0.,1.));
    float arco=sin(m*3.14159);
    vec3 p=mix(pa,pb,m);
    p+=azar*arco*viaje*(.55+1.5*s.y*s.y);
    p.xz=rot(arco*viaje*(1.4*(s.z-.2)))*p.xz;
    p+=mix(.012,.0025,calmo)*sin(t*vec3(.9,1.1,.7)+s.xyz*40.);
    p*=1.+latido*.035*(1.-calmo*.8);
    p.xz=rot(giro.x)*p.xz; p.yz=rot(giro.y)*p.yz;
    float piso=-1.32;
    if (espejo>.5) p.y=2.*piso-p.y;
    float w=(4.6-p.z)/4.6; w=max(w,.12);
    vec2 q=p.xy*px/w;
    // el dedo aparta la luz
    vec2 d=q-dedo.xy; float l=length(d); float f=dedo.z*exp(-l*l/(2.*3400.*dpr*dpr));
    q+=d/max(l,1.)*f*44.*dpr;
    vec2 clip=(q+centro)/pantalla*2.;
    float foco=abs(p.z-.25);
    float tam=mix(a.w,b.w,m)*(1.15+.8*s.x*s.x)*(1.+foco*.55)/w;
    float luz=mix(la,lb,m)*brillo/(1.+foco*foco*1.1)*(1.+junta*.5)*(1.+f*1.2);
    if (espejo>.5) { luz*=.2*smoothstep(-3.1,piso,p.y)*(1.-.65*calmo); tam*=1.7; }
    // con poca densidad en ruta conviene más luz; reunidos, menos
    luz*=mix(1.,.16,j*(1.-m));
    tam*=1.-.4*calmo; luz*=1.+.25*calmo;
    gl_PointSize=max(1.,tam*dpr*1.25);
    color=mix(ca.rgb,cb.rgb,m)*luz;
    gl_Position=vec4(clip,0.,1.);
  }`;
  const FS = `#version 300 es
  precision mediump float; in vec3 color; out vec4 o;
  void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.08,d); o=vec4(color*a,1.); }`;

  // Bokeh: motas grandes y desenfocadas delante y detrás
  const VSB = `#version 300 es
  precision highp float; layout(location=0) in vec4 s; uniform float t, dpr; uniform vec2 giro, pantalla; uniform vec3 tono; out vec4 c;
  void main(){
    float z=s.z; vec2 p=vec2(fract(s.x+giro.x*.05*(z+.3)+.012*sin(t*.2+s.w*9.)),fract(s.y+t*(.004+.01*z)))*2.4-1.2;
    float r=mix(2.,30.,pow(z,5.))*dpr; gl_PointSize=r*2.; gl_Position=vec4(p,0.,1.);
    c=vec4(tono*mix(.55,.05,pow(z,.6))*(.4+.6*sin(t*(.3+s.w)+s.x*30.)*sin(t*.4+s.y*20.)+.3), z);
  }`;
  const FSB = `#version 300 es
  precision mediump float; in vec4 c; out vec4 o;
  void main(){ float d=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,.82,d)*(.7+.3*d); o=vec4(max(c.rgb,0.)*a,1.); }`;

  const VSQ = `#version 300 es
  out vec2 uv; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); uv=p; gl_Position=vec4(p*2.-1.,0.,1.); }`;
  const FSBLUR = `#version 300 es
  precision mediump float; in vec2 uv; uniform sampler2D tex; uniform vec2 paso; out vec4 o;
  void main(){ vec3 c=texture(tex,uv).rgb*.227; c+=(texture(tex,uv+paso*1.385).rgb+texture(tex,uv-paso*1.385).rgb)*.316; c+=(texture(tex,uv+paso*3.231).rgb+texture(tex,uv-paso*3.231).rgb)*.0703; o=vec4(c,1.); }`;
  const FSFIN = `#version 300 es
  precision highp float; in vec2 uv; uniform sampler2D tex, b1, b2; uniform vec3 fondo, halo; uniform vec2 pantalla, centro; uniform float t, destello, limite, corte, px, calmo; out vec4 o;
  float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  void main(){
    vec2 p=(uv-.5)*pantalla-centro; float u=min(pantalla.x,pantalla.y*.6);
    float d=length(p*vec2(1.,.86))/u;
    float base=smoothstep(1.05,-.25,uv.y);
    vec3 c=fondo*(.12+.42*base)+halo*exp(-d*d*4.2)*.3;
    // piso: una franja de luz donde se apoya la figura
    float y=(p.y/px+1.32)*.42; c+=halo*exp(-y*y*220.)*exp(-p.x*p.x/(u*u)*2.5)*.22;
    c*=smoothstep(1.75,.45,length((uv-.5)*vec2(1.1,1.35))*1.35);
    vec3 luz=texture(tex,uv).rgb+(texture(b1,uv).rgb*.7+texture(b2,uv).rgb*.42)*(1.-.68*calmo);
    luz*=mix(1.,.36,limite*smoothstep(corte+.015,corte-.06,uv.y));
    c+=luz; c+=(halo+.12)*destello*exp(-d*d*1.4)*2.;
    c=1.-exp(-c*1.35); c=pow(c,vec3(1./2.2));
    o=vec4(c+(h(uv*pantalla+fract(t))-.5)*.022,1.);
  }`;

  const programa = (v, f) => {
    const p = gl.createProgram();
    for (const [tipo, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const x = gl.getActiveUniform(p, i).name; u[x] = gl.getUniformLocation(p, x); }
    return { p, u };
  };
  const puntos = programa(VS, FS), motas = programa(VSB, FSB), borroso = programa(VSQ, FSBLUR), fin = programa(VSQ, FSFIN);

  const bufer = datos => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, datos, gl.STATIC_DRAW); return b; };
  const azarDe = n => { const d = new Float32Array(n * 4); for (let i = 0; i < d.length; i++) d[i] = Math.random(); return d; };
  const semillas = bufer(azarDe(N)), MOTAS = 90, bufMotas = bufer(azarDe(MOTAS)), vaoMotas = gl.createVertexArray(), vao = gl.createVertexArray(), vacio = gl.createVertexArray();
  gl.bindVertexArray(vaoMotas); gl.bindBuffer(gl.ARRAY_BUFFER, bufMotas); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);

  const figuras = {};
  const figura = n => figuras[n] || (figuras[n] = bufer(Formas.crear(n, N)));
  function enlazar(de, a) {
    gl.bindVertexArray(vao);
    [de, a].forEach((f, k) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, figura(f));
      for (const j of [0, 1]) { gl.enableVertexAttribArray(k * 2 + j); gl.vertexAttribPointer(k * 2 + j, 4, gl.FLOAT, false, 32, j * 16); }
    });
    gl.bindBuffer(gl.ARRAY_BUFFER, semillas); gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 4, gl.FLOAT, false, 0, 0);
  }

  /* ----- Texturas para el resplandor ----- */
  let W, H, D, tex = [];
  const objetivo = (w, h) => {
    const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x);
    if (hdr) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0);
    return { x, f, w, h };
  };
  function medir() {
    D = Math.min(devicePixelRatio || 1, 2) * calidad;
    W = Math.round(lienzo.clientWidth * D); H = Math.round(lienzo.clientHeight * D);
    lienzo.width = W; lienzo.height = H;
    tex.forEach(o => { gl.deleteTexture(o.x); gl.deleteFramebuffer(o.f); });
    const m = k => [Math.max(1, W >> k), Math.max(1, H >> k)];
    tex = [objetivo(W, H), objetivo(...m(2)), objetivo(...m(2)), objetivo(...m(4)), objetivo(...m(4))];
  }

  /* ----- Estado ----- */
  const est = { de: "caja", a: "caja", mezcla: 1, dur: 2.8, junta: 0, juntaMeta: 0, destello: 0, viaje: 1, giro: [0, 0], vel: [0, 0], arrastre: [0, 0], dedo: [0, 0, 0], toque: 0, latido: 0,
    fondo: [0, 0, 0], halo: [0, 0, 0], fondoMeta: [0, 0, 0], haloMeta: [0, 0, 0], limite: 0, vaiven: 1, vaivenMeta: 1, marco: null, meta: null };
  const lin = h => [1, 3, 5].map(k => Math.pow(parseInt(h.slice(k, k + 2), 16) / 255, 2.2));

  function pasada(o, prog, entrada, paso) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, o.f); gl.viewport(0, 0, o.w, o.h); gl.useProgram(prog.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, entrada.x); gl.uniform1i(prog.u.tex, 0); gl.uniform2f(prog.u.paso, paso[0] / entrada.w, paso[1] / entrada.h);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  let antes = 0, reloj = 0, lentos = 0, medidos = 0;
  function cuadro(ms) {
    requestAnimationFrame(cuadro);
    const bruto = (ms - antes) / 1000, dt = Math.min(.1, bruto); antes = ms;
    if (document.hidden) return;
    reloj += calma ? 0 : dt;
    // si el celular se queda corto, baja un poco la resolución y la cantidad de puntos
    if (reloj > 1.5 && bruto < .5) { medidos++; if (bruto > .026) lentos++; if (medidos === 50) { if (lentos > 28 && calidad > .6) { calidad *= .82; dibujados = Math.round(Math.max(N * .55, dibujados * .82)); medir(); } medidos = lentos = 0; } }

    const e = est, s = k => 1 - Math.exp(-dt * k);
    e.mezcla = Math.min(1, e.mezcla + dt / e.dur);
    if (e.mezcla >= 1 && e.de !== e.a) { e.de = e.a; e.junta = 0; enlazar(e.a, e.a); }
    if (e.mezcla >= 1) e.junta += e.juntaMeta > e.junta ? Math.min(e.juntaMeta - e.junta, dt * 2) : (e.juntaMeta - e.junta) * s(4);
    e.destello *= Math.exp(-dt * 2.6); e.toque += ((e.dedo[2] ? 1 : 0) - e.toque) * s(7);
    for (const k of [0, 1]) { e.arrastre[k] += e.vel[k] * dt; e.vel[k] *= Math.exp(-dt * 2.2); if (!e.dedo[2]) e.arrastre[k] *= Math.exp(-dt * .55); }
    for (let k = 0; k < 3; k++) { e.fondo[k] += (e.fondoMeta[k] - e.fondo[k]) * s(1.6); e.halo[k] += (e.haloMeta[k] - e.halo[k]) * s(1.6); }
    const l = (reloj * 1.1) % 1; e.latido = Math.exp(-Math.pow((l - .1) * 14, 2)) + .6 * Math.exp(-Math.pow((l - .32) * 14, 2));
    e.vaiven += (e.vaivenMeta - e.vaiven) * s(2);
    e.giro[0] = Math.sin(reloj * .42) * .42 * e.vaiven + e.arrastre[0]; e.giro[1] = -.17 * e.vaiven + Math.sin(reloj * .3) * .04 + e.arrastre[1];

    // la figura ocupa el espacio libre que deja el texto: [centro, radio, inicio del texto]
    e.marco = e.marco.map((v, k) => v + (e.meta[k] - v) * s(3));
    const px = Math.min(W * .5 / 1.22, e.marco[1] * D / 1.2), cy = H / 2 - e.marco[0] * D;
    gl.bindFramebuffer(gl.FRAMEBUFFER, tex[0].f); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(motas.p); gl.bindVertexArray(vaoMotas);
    gl.uniform1f(motas.u.t, reloj); gl.uniform1f(motas.u.dpr, D); gl.uniform2f(motas.u.giro, e.giro[0], 0); gl.uniform3f(motas.u.tono, e.halo[0] * .8 + .1, e.halo[1] * .8 + .06, e.halo[2] * .8 + .06);
    gl.drawArrays(gl.POINTS, 0, MOTAS);
    gl.useProgram(puntos.p); gl.bindVertexArray(vao);
    const u = puntos.u;
    const calmo = Math.max(0, Math.min(1, (1 - e.vaiven) / .78)); gl.uniform1f(u.calmo, calmo); gl.uniform1f(u.t, reloj); gl.uniform1f(u.mezcla, e.mezcla); gl.uniform1f(u.junta, e.junta); gl.uniform1f(u.px, px); gl.uniform1f(u.dpr, D); gl.uniform1f(u.viaje, calma ? 0 : e.viaje); gl.uniform1f(u.latido, calma ? 0 : e.latido);
    gl.uniform1f(u.brillo, .5 * (42000 / dibujados) * Math.pow(px / D / 150, 1.2)); gl.uniform2f(u.pantalla, W, H); gl.uniform2f(u.centro, 0, cy); gl.uniform2f(u.giro, e.giro[0], e.giro[1]);
    gl.uniform3f(u.dedo, e.dedo[0] * D - W / 2, H / 2 - e.dedo[1] * D - cy, calma ? 0 : e.toque * (1 - Math.min(1, e.junta * 3)));
    gl.uniform1f(u.espejo, 1); gl.drawArrays(gl.POINTS, 0, dibujados >> 1);
    gl.uniform1f(u.espejo, 0); gl.drawArrays(gl.POINTS, 0, dibujados);
    gl.disable(gl.BLEND); gl.bindVertexArray(vacio);
    pasada(tex[2], borroso, tex[0], [3, 0]); pasada(tex[1], borroso, tex[2], [0, 1]); pasada(tex[2], borroso, tex[1], [1, 0]); pasada(tex[1], borroso, tex[2], [0, 1.4]);
    pasada(tex[4], borroso, tex[1], [3, 0]); pasada(tex[3], borroso, tex[4], [0, 1]); pasada(tex[4], borroso, tex[3], [1.3, 0]); pasada(tex[3], borroso, tex[4], [0, 1.3]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.useProgram(fin.p);
    [[0, "tex", tex[0]], [1, "b1", tex[1]], [2, "b2", tex[3]]].forEach(([k, n, o]) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, o.x); gl.uniform1i(fin.u[n], k); });
    gl.uniform3fv(fin.u.fondo, e.fondo); gl.uniform3fv(fin.u.halo, e.halo); gl.uniform2f(fin.u.pantalla, W, H); gl.uniform2f(fin.u.centro, 0, cy);
    gl.uniform1f(fin.u.t, reloj); gl.uniform1f(fin.u.destello, calma ? 0 : e.destello); gl.uniform1f(fin.u.limite, e.limite); gl.uniform1f(fin.u.corte, 1 - e.marco[2] * D / H); gl.uniform1f(fin.u.px, px); gl.uniform1f(fin.u.calmo, calmo);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  medir(); addEventListener("resize", medir);
  lienzo.addEventListener("webglcontextlost", () => location.reload());
  return {
    empezar(nombre, fondo, halo) { est.de = est.a = nombre; enlazar(nombre, nombre); this.ambiente(fondo, halo); est.fondo = [...est.fondoMeta]; est.halo = est.haloMeta.map(x => x * .2); requestAnimationFrame(cuadro); },
    ambiente(fondo, halo) { est.fondoMeta = lin(fondo); est.haloMeta = lin(halo); },
    ir(nombre, estallar) { if (est.mezcla < 1) est.de = est.a; est.a = nombre; enlazar(est.de, nombre); est.mezcla = 0; est.juntaMeta = 0; if (!estallar) est.junta = 0; est.viaje = estallar ? 1 : .55; est.dur = calma ? .01 : estallar ? 2.8 : 2.1; est.destello = estallar ? 1 : 0; est.arrastre = [0, 0]; est.vel = [0, 0]; },
    preparar(nombre) { figura(nombre); },
    juntar(v) { est.juntaMeta = v; if (est.mezcla >= 1 && v > est.junta) est.junta = v; },
    encuadrar(desde, hasta) { est.meta = [(desde + hasta) / 2, Math.max(60, (hasta - desde) / 2), hasta]; if (!est.marco) est.marco = [...est.meta]; },
    // las frases casi no giran, para que se lean
    quieta(si) { est.vaivenMeta = si ? .22 : 1; },
    texto(v) { est.limite = v; },
    dedo(x, y, activo) { est.dedo = [x, y, activo ? 1 : 0]; },
    arrastrar(dx, dy, dt) { const k = .0075; est.arrastre[0] += dx * k; est.arrastre[1] = Math.max(-.7, Math.min(.9, est.arrastre[1] + dy * k * .6)); est.vel = [dx * k / dt * .5, 0]; },
    get ocupada() { return est.mezcla < 1; }
  };
}
