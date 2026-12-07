"use client";

import { useEffect, useRef } from "react";

type Point = [number, number, number];
type Face = { points: Point[]; tone: number; metal: boolean };

function headsetMesh() {
  const faces: Face[] = [];
  function surface(rows: number, cols: number, sample: (a: number, b: number) => Point, tone: number, metal = false) {
    const grid = Array.from({length: rows + 1}, (_, i) =>
      Array.from({length: cols + 1}, (_, j) => sample(i / rows, j / cols * Math.PI * 2)));
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++)
      faces.push({ points: [grid[i][j], grid[i+1][j], grid[i+1][j+1], grid[i][j+1]], tone, metal });
  }
  function arch(start: number, end: number, radius: number, width: number, depth: number, tone: number, metal = false) {
    surface(44, 14, (u,v) => {
      const a = start + (end-start)*u, r = radius + width*Math.cos(v);
      return [r*Math.cos(a), .04+r*1.19*Math.sin(a), depth*Math.sin(v)];
    }, tone, metal);
  }
  arch(0, Math.PI, 1.03, .052, .134, 110, true);
  arch(.21, Math.PI-.21, 1.035, .083, .165, 48);
  for (const side of [-1,1]) {
    // Revolve the cushion and shell profiles around the earcup axle.
    const cup = (profile: number[][], tone: number, metal = false) =>
      surface(profile.length-1, 48, (u,v) => {
        const [x,r] = profile[Math.round(u*(profile.length-1))];
        return [side*x, -.36 + r*.60*Math.cos(v), r*.46*Math.sin(v)];
      }, tone, metal);
    cup([[.72,.51],[.69,.61],[.69,.81],[.72,.94],[.81,1],[.92,.96],[.95,.80],[.9,.51],[.72,.51]],52);
    cup([[.84,0],[.84,.56],[.85,.75]],26);
    cup([[.92,.85],[.96,1],[1.03,1.015],[1.12,.95],[1.18,.80],[1.21,.52],[1.22,0]],65,true);
    cup([[1.025,1.017],[1.04,1.014]],140,true);
    cup([[1.18,.80],[1.19,.77]],120,true);
  }
  surface(28,12,(u,v) => [1.12-.68*u*u+.034*Math.cos(v), -.55-.28*u+.034*Math.sin(v), .20+1.04*u],125,true);
  surface(14,24,(u,v)=>[.44+.10*Math.sin(Math.PI*u)*Math.cos(v),-.83+.09*Math.sin(Math.PI*u)*Math.sin(v),1.24+.15*Math.cos(Math.PI*u)],45);
  return faces;
}

export default function Headset() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const mesh = headsetMesh();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function draw() {
      frame = 0;
      if (!canvas || !ctx) return;
      const box = canvas.getBoundingClientRect();
      const hero = canvas.closest("section")!.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) return;
      const progress = reduced.matches ? 0 : Math.min(1, Math.max(0, scrollY / Math.max(1, hero.height*.82)));
      const yaw = -.85 + progress*4.4, c = Math.cos(yaw), s = Math.sin(yaw);
      const scale = Math.min(box.width,box.height)*.305;
      const dpr = Math.min(devicePixelRatio,2);
      const w = Math.round(box.width*dpr), h = Math.round(box.height*dpr);
      if (canvas.width !== w || canvas.height !== h) {canvas.width=w;canvas.height=h;}
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.clearRect(0,0,box.width,box.height);
      function rotate([x,y,z]: Point): Point {
        const a=x*c+z*s, b=z*c-x*s;
        return [a, y*.98-b*.199, y*.199+b*.98];
      }
      const sorted = mesh.map(face => {
        const p = face.points.map(rotate);
        return {face,p,z:p.reduce((sum,v)=>sum+v[2],0)/4};
      }).sort((a,b)=>a.z-b.z);
      for(const {face,p} of sorted) {
        const [a,b,d]=p;
        const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];
        const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
        const mag=Math.hypot(nx,ny,nz)||1, dir=nz<0?-1:1;
        const light=Math.max(0,dir*(-.46*nx+.72*ny+.52*nz)/mag);
        const rim=Math.pow(1-Math.min(1,Math.abs(nz)/mag),3);
        const level=face.tone*(.32+.82*light)+rim*33+(face.metal?75*Math.pow(light,12):0);
        ctx.fillStyle=ctx.strokeStyle="rgb("+[level*.83,level*.94,level+10].map(Math.round).join(",")+")";
        ctx.beginPath();
        p.forEach(([x,y,z],i)=>{
          const k=scale*5/(5-z), px=box.width/2+x*k, py=box.height*.54-y*k;
          if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
        });
        ctx.closePath();ctx.fill();ctx.lineWidth=.55;ctx.stroke();
      }
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(draw);}
    const observer=new ResizeObserver(schedule);observer.observe(canvas);
    window.addEventListener("scroll",schedule,{passive:true});reduced.addEventListener("change",schedule);schedule();
    return ()=>{observer.disconnect();cancelAnimationFrame(frame);window.removeEventListener("scroll",schedule);reduced.removeEventListener("change",schedule);};
  }, []);
  return <canvas ref={ref} className="p-head-model" role="img" aria-label="Headset tridimensional com microfone" />;
}