"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { usePortfolioUI } from "./providers/PortfolioProviders";

// Project a trefoil curve and paint its cross sections from back to front.
const curve = Array.from({ length: 340 }, (_, i) => {
  const t = i * Math.PI / 170;
  return [Math.sin(t) + 2 * Math.sin(2*t), Math.cos(t) - 2 * Math.cos(2*t), -Math.sin(3*t)] as const;
});

export function Knot() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { preferences } = usePortfolioUI();
  const [paused, setPaused] = useState(false);
  const phase = useRef(0);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, last = 0, visible = false, tilt = 0, target = 0;
    function draw(time: number) {
      if (!ctx) return;
      const moving = !paused && !preferences.reduceMotion && !media.matches && visible;
      if (moving) frame = requestAnimationFrame(draw);
      if (moving && time - last < 33) return;
      if (moving) phase.current += Math.min(time-last,50)*0.00032;
      last = time;
      tilt += (target - tilt) * 0.12;
      const a = phase.current;
      const angle = 0.35 + Math.sin(a)*0.32 + tilt;
      const c = Math.cos(angle), s = Math.sin(angle);
      const points = curve.map(([x,y,z]) => [x*c+z*s,y,z*c-x*s] as const);
      const slices = points.map(([x,y,z],i) => {
        const [nx,ny,nz] = points[(i+1)%points.length]!;
        return {x,y,z, angle: Math.atan2(ny-y,nx-x), ratio: Math.abs(nz-z)/Math.hypot(nx-x,ny-y,nz-z)};
      });
      ctx.resetTransform();
      ctx.clearRect(0,0,960,960);
      ctx.translate(480,508);
      ctx.scale(127,127);
      ctx.rotate(-0.42 + Math.sin(a*0.74)*0.22);
      for (const p of slices.sort((a,b)=>a.z-b.z)) {
        const light = 0.5 + p.z*0.11;
        const g = ctx.createLinearGradient(p.x-.42,p.y-.55,p.x+.42,p.y+.55);
        g.addColorStop(0, "#ff9772");
        g.addColorStop(.22, "#ff5924");
        g.addColorStop(.52, "hsl(11 95% "+(33+light*30)+"%)");
        g.addColorStop(.85, "#8c1406");
        g.addColorStop(1,"#420900");
        ctx.beginPath();
        ctx.ellipse(p.x,p.y,.1+.61*p.ratio,.71,p.angle,0,2*Math.PI);
        ctx.fillStyle=g;
        ctx.fill();
        ctx.lineWidth=.011;
        ctx.strokeStyle="rgba(73,9,0,.6)";
        ctx.stroke();
      }
    }
    function restart() { cancelAnimationFrame(frame); draw(performance.now()); }
    const observer = new IntersectionObserver(([entry])=>{visible=!!entry?.isIntersecting; restart();});
    observer.observe(canvas);
    const move = (e: PointerEvent) => {target=(e.offsetX/canvas.clientWidth-.5)*1.3;};
    const reset = () => {target=0;};
    canvas.addEventListener("pointermove",move);
    canvas.addEventListener("pointerleave",reset);
    media.addEventListener("change",restart);
    restart();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      media.removeEventListener("change",restart);
      canvas.removeEventListener("pointermove",move);
      canvas.removeEventListener("pointerleave",reset);
    };
  },[paused,preferences.reduceMotion]);

  return <figure className="knot">
    <canvas ref={ref} width="960" height="960" aria-label="Sculpture of a vermilion trefoil knot" role="img" />
    <figcaption>Fig. 01 &nbsp; / &nbsp; Trefoil</figcaption>
    {!preferences.reduceMotion && <button type="button" aria-label={paused?"Play sculpture":"Pause sculpture"} onClick={()=>setPaused(!paused)}>
      {paused?<Play size={15}/>:<Pause size={15}/>}
    </button>}
  </figure>;
}
