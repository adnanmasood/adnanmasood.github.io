// Render a deterministic field once at display resolution. No animation loop.
(() => {
  const canvas = document.querySelector('#field');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const scale = Math.min(devicePixelRatio || 1, 2);
    const mobile = w <= 760;
    const width = Math.min(w, 1900);
    const start = mobile ? 0 : (w - width) / 2 + width * .28;
    const end = w;
    let seed = 739;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const fade = x => Math.min(1,Math.max(0,(x-start)/(width*.29)));
    const unit = Math.min(1.25,h/570);
    const pi = Math.PI;
    const span = width * (mobile ? 1 : .72);
    canvas.width = w * scale;
    canvas.height = h * scale;
    ctx.scale(scale,scale);
    ctx.globalCompositeOperation = 'lighter';

    function glow(x, y, radius, power) {
      const g = ctx.createRadialGradient(x,y,0,x,y,radius);
      g.addColorStop(0,'rgba(63,146,255,'+power+')');
      g.addColorStop(.34,'rgba(35,105,255,'+(power*.34)+')');
      g.addColorStop(1,'rgba(33,84,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x-radius, y-radius, radius*2, radius*2);
    }
    function dot(x,y,r,a) {
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(x,y,r,0,pi*2);
      ctx.fill();
    }
    // Connect nearby stars with a fine mesh.
    const nodes = [];
    for (let i=0; i<(mobile?75:185); i++) {
      const x = start + (end-start)*random(), y = random()*h;
      const brightness = (.18 + random()*.82) * (mobile ? Math.min(1, y/h*2) : fade(x)**2);
      const size = (.65 + random()**5 * 2.3)*unit;
      ctx.strokeStyle = '#397bdf';
      ctx.lineWidth = .68;
      for (const [nx,ny] of nodes) {
        const length = Math.hypot((x-nx)*.85,y-ny)/(130*unit);
        if (length < 1) {
          ctx.globalAlpha = brightness * .43 * (1-length);
          ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(nx,ny); ctx.stroke();
        }
      }
      nodes.push([x,y]);
      if (size > unit*1.2) {
        ctx.globalAlpha = brightness;
        glow(x,y,size*5,.65);
      }
      ctx.fillStyle = '#65b3ff';
      dot(x,y,size,brightness*.9);
    }
    ctx.fillStyle = '#96c6ff';
    for (let i=0;i<(mobile?310:910);i++) {
      const x = start + (end-start)*random();
      dot(x,random()*h,random()*.94,random()*.6*(mobile?1:fade(x)));
    }

    // A swept surface sampled as rows of fine luminous dots.
    function surface(x,t) {
      const u = (x-start)/span;
      const phase = mobile ? 2*pi*u + .6 : u*2.55*pi - .85;
      const y = .57 + .15*Math.sin(phase + 1.24*t)
        + .074*Math.cos(phase*1.78 - 1.3*t)
        + t*(.135 + .077*Math.cos(phase+.85*t)) - .065*u;
      return h*(mobile ? y+.1 : y+.065);
    }
    const step = mobile ? 5 : 5.7;
    for (let j=0; j<=60; j++) {
      const t = j/30-1;
      const density = (1-Math.abs(t)**2)*.64+.12;
      const light = ctx.createLinearGradient(start,0,end,0);
      light.addColorStop(0, mobile?'#145eb5':'#10297b00');
      light.addColorStop(.29,'#2870e5');
      light.addColorStop(.56,'#399eff');
      light.addColorStop(1,'#3374ff');
      ctx.fillStyle = light;
      for(let x=start;x<end;x+=step) {
        const xx = x + Math.sin(t*2.2+x*.008)*11;
        const y = surface(xx,t);
        const strength = mobile ? .8 : fade(x);
        const alpha = density*strength*(.59+random()*.4);
        const r = .62 + .72*Math.pow(Math.cos(t*3.3+x*.004),2);
        dot(xx,y,r*unit,alpha);
      }
      if (j%6===0) {
        ctx.beginPath();
        for(let x=start;x<=end;x+=2) ctx.lineTo(x,surface(x,t));
        ctx.globalAlpha = .17*density;
        ctx.strokeStyle = light;
        ctx.lineWidth = .7;
        ctx.stroke();
      }
    }
    for(let i=0;i<58;i++) {
      const x = start + (end-start)*random(), y = surface(x,random()*1.86-.93);
      const strength = (mobile ? .75 : fade(x)**2)*random();
      ctx.globalAlpha = strength;
      glow(x,y,14,.58);
      ctx.fillStyle = '#82c3ff';
      dot(x,y,unit*2.1,strength);
    }
  }
  draw();
  let timer;
  window.addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(draw,125);
  });
})();
