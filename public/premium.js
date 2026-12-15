(()=>{const intro=document.querySelector('.intro');setTimeout(()=>intro?.classList.add('done'),matchMedia('(prefers-reduced-motion: reduce)').matches?1750:2250);const d=document.querySelector('.cursor-dot'),r=document.querySelector('.cursor-ring');if(d&&r&&matchMedia('(pointer:fine)').matches){let rx=0,ry=0,mx=0,my=0;addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;d.style.left=mx+'px';d.style.top=my+'px'});const tick=()=>{rx+=(mx-rx)*.17;ry+=(my-ry)*.17;r.style.left=rx+'px';r.style.top=ry+'px';requestAnimationFrame(tick)};tick();document.querySelectorAll('a,button').forEach(el=>{el.addEventListener('mouseenter',()=>r.classList.add('hot'));el.addEventListener('mouseleave',()=>r.classList.remove('hot'))})}const nav=document.querySelector('.nav');addEventListener('scroll',()=>nav?.classList.toggle('scrolled',scrollY>36));})();


/* Spatially varying canopy deformation: the wall and raised lettering never move. */
(()=> {
  const intro=document.querySelector('.intro');
  if(!intro||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const style=document.createElement('style');
  style.textContent='.intro::before,.intro::after{animation:none!important;transform:none!important}.intro.livane-live-canopy::before,.intro.livane-live-canopy::after{display:none!important}';
  document.head.append(style);
  const canvas=document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',zIndex:'1',pointerEvents:'none',mixBlendMode:'multiply'});
  const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false});
  if(!gl)return;
  function shader(type,src){const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){gl.deleteShader(sh);return null;}return sh;}
  const vert=shader(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 uv;void main(){gl_Position=vec4(a,0.,1.);uv=vec2(a.x*.5+.5,.5-a.y*.5);}');
  const frag=shader(gl.FRAGMENT_SHADER,[
    'precision mediump float;varying vec2 uv;uniform sampler2D tex;uniform vec4 rect;uniform float time,phase,opacity;',
    'void main(){vec2 p=(uv-rect.xy)/rect.zw;',
    'float t=time+phase;',
    // Different positions respond differently to the same passing breeze.
    'float gust=.60*sin(3.8*t+4.1*p.x+2.6*p.y)+.26*sin(6.1*t-5.4*p.x+3.2*p.y)+.14*sin(10.4*t+8.1*p.y);',
    'float bend=clamp(.25+.63*p.y+.30*(1.-p.x),.25,1.);',
    'vec2 d=vec2(.018*gust,.022*sin(4.9*t+4.2*p.x-2.7*p.y))*bend;',
    'd+=vec2(.006*sin(13.3*t+21.0*p.x+8.0*p.y)+.003*sin(21.7*t-30.0*p.y),.007*sin(11.7*t-17.0*p.x+12.0*p.y)+.003*sin(19.3*t+24.0*p.x));',
    'vec2 q=p+d;float edge=smoothstep(0.,.025,q.x)*smoothstep(0.,.025,q.y)*smoothstep(0.,.025,1.-q.x)*smoothstep(0.,.025,1.-q.y);',
    'float a=texture2D(tex,clamp(q,0.,1.)).a*edge*opacity;',
    'a*=.94+.06*sin(5.2*t+9.0*p.x+4.0*p.y);',
    'gl_FragColor=vec4(.27,.23,.18,a);}'
  ].join('\n'));
  if(!vert||!frag)return;
  const program=gl.createProgram();gl.attachShader(program,vert);gl.attachShader(program,frag);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
  gl.useProgram(program);
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const attr=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
  const uniforms={};for(const n of ['tex','rect','time','phase','opacity'])uniforms[n]=gl.getUniformLocation(program,n);
  gl.uniform1i(uniforms.tex,0);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const load=url=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);resolve(tex);};im.onerror=reject;im.src=url;});
  Promise.all([load('/assets/livane-leaf-canopy-top.webp'),load('/assets/livane-leaf-canopy-side.webp')]).then(textures=>{
    if(intro.classList.contains('done'))return;
    intro.prepend(canvas);
    let started=performance.now(),stopped=false;
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stopped=true;intro.classList.remove('livane-live-canopy');canvas.remove();});
    const frame=now=>{
      if(stopped||intro.classList.contains('done'))return;
      const w=intro.clientWidth,h=intro.clientHeight;
      const ratio=Math.min(devicePixelRatio||1,1.5,1100/Math.max(w,h));
      const cw=Math.max(1,Math.round(w*ratio)),ch=Math.max(1,Math.round(h*ratio));
      if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;gl.viewport(0,0,cw,ch);}
      gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
      const mobile=matchMedia('(max-aspect-ratio:6/5)').matches;
      const rects=mobile?[[-.32,-.02,1.40,.31],[.50,.32,.55,.61]]:[[.16,-.04,.87,.46],[.73,.20,.30,.82]];
      gl.uniform1f(uniforms.time,(now-started)/1000+.72);
      textures.forEach((tex,i)=>{gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform4fv(uniforms.rect,rects[i]);gl.uniform1f(uniforms.phase,i?1.57:0);gl.uniform1f(uniforms.opacity,i?.70:.86);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);});
      intro.classList.add('livane-live-canopy');
      requestAnimationFrame(frame);
    };
    frame(performance.now());
  }).catch(()=>{canvas.remove();});
})();
