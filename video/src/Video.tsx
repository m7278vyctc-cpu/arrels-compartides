import React from 'react';
import {
  AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring,
  staticFile, useCurrentFrame, useVideoConfig, Easing,
} from 'remotion';
import data from './data.json';

export const C = {
  navy: '#1F3A93', ink: '#13213F', cream: '#F6EEDC', orange: '#E8762C',
  teal: '#2BB3A6', gold: '#FFB547', white: '#FFFFFF',
};
const FONT = 'DM Sans, sans-serif';
const HAND = 'Caveat, cursive';
const FPS = 30;
type Scene = (typeof data.scenes)[number] & Record<string, any>;
const f = (s: number) => Math.round(s * FPS);

const useEnter = (delay = 0, damping = 14) => {
  const frame = useCurrentFrame();
  return spring({frame: frame - delay, fps: FPS, config: {damping, mass: 0.6}});
};

/* ---------- Cámara: push-in lento + punch zooms + entrada con zoom-blur ---------- */
const Camera: React.FC<{scene: Scene; children: React.ReactNode; origin?: string}> = ({scene, children, origin = '50% 38%'}) => {
  const frame = useCurrentFrame();
  const dur = f(scene.dur);
  let scale = interpolate(frame, [0, dur], [1.04, 1.12]);
  for (const p of (scene.punch || []) as number[]) {
    const pf = f(p);
    const inS = spring({frame: frame - pf, fps: FPS, config: {damping: 18, mass: 0.5}});
    const outS = spring({frame: frame - pf - 45, fps: FPS, config: {damping: 20}});
    scale += 0.14 * (inS - outS);
  }
  const enter = interpolate(frame, [0, 9], [0.28, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const blur = interpolate(frame, [0, 9], [14, 0], {extrapolateRight: 'clamp'});
  const shakeX = frame < 9 ? Math.sin(frame * 2.1) * (9 - frame) * 1.5 : 0;
  return (
    <AbsoluteFill style={{transform: `translateX(${shakeX}px) scale(${scale + enter})`, transformOrigin: origin, filter: `blur(${blur}px)`}}>
      {children}
    </AbsoluteFill>
  );
};

const Flash: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 2, 7], [0.9, 0.6, 0], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: C.white, opacity: o}} />;
};

const Vignette = () => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(10,20,45,0.45) 100%)'}} />
);

/* ---------- Subtítulos palabra a palabra ---------- */
const Captions: React.FC<{scene: Scene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const caps = scene.captions as any[];
  const idx = caps.findIndex((c, i) => t >= c.s && t < (caps[i + 1]?.s ?? c.e + 0.6) && t < c.e + 0.6);
  if (idx < 0) return null;
  const c = caps[idx];
  const pop = spring({frame: frame - f(c.s), fps: FPS, config: {damping: 12, mass: 0.4}});
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 160, right: 160, bottom: 70, margin: '0 auto',
        fontFamily: FONT, fontWeight: 800, fontSize: 62, color: C.white, textAlign: 'center', maxWidth: 1500,
        transform: `scale(${0.8 + 0.2 * pop}) translateY(${(1 - pop) * 20}px)`, lineHeight: 1.15,
        textShadow: '0 4px 0 rgba(10,20,45,0.85), 0 0 24px rgba(10,20,45,0.6)', letterSpacing: -0.5,
      }}>
        {c.w.map((w: any, i: number) => {
          const active = t >= w.s - 0.03 && t < w.e + 0.05;
          return (
            <React.Fragment key={i}><span style={{
              display: 'inline-block', margin: '0 0.22em',
              color: active ? C.gold : w.hl ? '#9FE7DE' : C.white,
              transform: `scale(${active ? 1.08 : 1})`,
            }}>{w.t}</span></React.Fragment>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Etiqueta de sección + barra de progreso ---------- */
const SectionTag: React.FC<{scene: Scene}> = ({scene}) => {
  const e = useEnter(4);
  if (!scene.num) return null;
  return (
    <div style={{position: 'absolute', top: 48, left: 56, display: 'flex', alignItems: 'center', gap: 14,
      transform: `translateX(${(1 - e) * -420}px)`, fontFamily: FONT}}>
      <div style={{background: C.orange, color: C.white, fontWeight: 800, fontSize: 28, padding: '8px 16px', borderRadius: 10}}>{scene.num}</div>
      <div style={{background: 'rgba(19,33,63,0.82)', color: C.white, fontWeight: 700, fontSize: 28, padding: '8px 20px', borderRadius: 10, letterSpacing: 1, textTransform: 'uppercase'}}>{scene.label}</div>
    </div>
  );
};

const Progress: React.FC = () => {
  const frame = useCurrentFrame();
  const total = f(data.total);
  return <div style={{position: 'absolute', top: 0, left: 0, height: 8, width: `${(frame / total) * 100}%`, background: C.orange}} />;
};

/* ---------- Rótulos ---------- */
const sidePos = (side?: string): React.CSSProperties =>
  side === 'left' ? {left: 70, top: 200} : {right: 70, top: 200};

const Out: React.FC<{dur: number; children: React.ReactNode}> = ({dur, children}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [dur - 8, dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <div style={{opacity: o}}>{children}</div>;
};

const Card: React.FC<{c: any}> = ({c}) => {
  const e = useEnter(0, 13);
  const dir = c.side === 'left' ? -1 : 1;
  return (
    <div style={{position: 'absolute', ...sidePos(c.side), width: c.small ? 620 : 560, fontFamily: FONT,
      transform: `translateX(${(1 - e) * 600 * dir}px) rotate(${(1 - e) * 6 * dir}deg)`}}>
      <div style={{background: C.cream, borderRadius: 22, padding: '26px 32px', boxShadow: '0 20px 50px rgba(10,20,45,0.35)', borderLeft: `10px solid ${C.orange}`}}>
        {c.kicker && <div style={{color: C.orange, fontWeight: 800, fontSize: 24, letterSpacing: 2, textTransform: 'uppercase'}}>{c.icon ? c.icon + '  ' : ''}{c.kicker}</div>}
        <div style={{color: C.navy, fontWeight: 800, fontSize: c.small ? 40 : 58, lineHeight: 1.05, marginTop: 6}}>{c.title}</div>
        {c.sub && <div style={{color: C.ink, fontWeight: 500, fontSize: 26, marginTop: 10, opacity: 0.85}}>{c.sub}</div>}
      </div>
    </div>
  );
};

const Chips: React.FC<{c: any}> = ({c}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{position: 'absolute', ...sidePos(c.side), width: 520, fontFamily: FONT, display: 'flex', flexDirection: 'column', alignItems: c.side === 'left' ? 'flex-start' : 'flex-end', gap: 14}}>
      <div style={{color: C.white, background: C.orange, fontWeight: 800, fontSize: 24, padding: '6px 14px', borderRadius: 8, letterSpacing: 2, textTransform: 'uppercase', transform: `scale(${spring({frame, fps: FPS, config: {damping: 12}})})`}}>{c.kicker}</div>
      {c.items.map((it: string, i: number) => {
        const e = spring({frame: frame - 6 - i * 6, fps: FPS, config: {damping: 12, mass: 0.5}});
        return <div key={i} style={{background: C.cream, color: C.navy, fontWeight: 800, fontSize: 38, padding: '12px 24px', borderRadius: 16,
          boxShadow: '0 12px 30px rgba(10,20,45,0.3)', transform: `scale(${e}) translateY(${(1 - e) * 30}px)`}}>{it}</div>;
      })}
    </div>
  );
};

const CheckList: React.FC<{c: any; title?: boolean}> = ({c}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: 90, top: 190, width: 600, fontFamily: FONT}}>
      <div style={{color: C.white, fontWeight: 800, fontSize: 30, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 18,
        transform: `translateX(${(1 - spring({frame, fps: FPS, config: {damping: 14}})) * -500}px)`}}>{c.kicker}</div>
      {c.items.map(([label, at]: [string, number], i: number) => {
        const e = spring({frame: frame - f(at), fps: FPS, config: {damping: 12, mass: 0.5}});
        const tick = spring({frame: frame - f(at) - 6, fps: FPS, config: {damping: 10}});
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 20, marginBottom: 16, opacity: e, transform: `translateX(${(1 - e) * -120}px)`}}>
            <div style={{width: 58, height: 58, borderRadius: 14, background: C.orange, display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.white, fontSize: 38, fontWeight: 800}}>
              <span style={{transform: `scale(${tick})`}}>✓</span>
            </div>
            <div style={{background: C.cream, color: C.navy, fontWeight: 800, fontSize: 40, padding: '8px 22px', borderRadius: 14}}>{label}</div>
          </div>
        );
      })}
    </div>
  );
};

const Steps: React.FC<{c: any}> = ({c}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: 90, top: 470, width: 620, fontFamily: FONT}}>
      {c.items.map(([label, at]: [string, number], i: number) => {
        const e = spring({frame: frame - f(at), fps: FPS, config: {damping: 12, mass: 0.5}});
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 20, marginBottom: 18, opacity: e, transform: `translateY(${(1 - e) * 40}px)`}}>
            <div style={{width: 64, height: 64, borderRadius: 32, background: C.orange, color: C.white, fontWeight: 800, fontSize: 34, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
            <div style={{color: C.white, fontWeight: 800, fontSize: 46}}>{label}</div>
          </div>
        );
      })}
    </div>
  );
};

const Badge: React.FC<{c: any}> = ({c}) => {
  const e = useEnter(0, 10);
  return (
    <div style={{position: 'absolute', right: 60, top: 50, fontFamily: FONT, transform: `scale(${e})`,
      background: C.ink, color: C.white, border: `3px solid ${C.gold}`, borderRadius: 14, padding: '10px 20px', fontWeight: 800, fontSize: 28}}>
      {c.title}
    </div>
  );
};

const Vs: React.FC<{c: any}> = ({c}) => {
  const frame = useCurrentFrame();
  const a = spring({frame, fps: FPS, config: {damping: 13}});
  const b = spring({frame: frame - f(c.bAt), fps: FPS, config: {damping: 11}});
  const strike = interpolate(frame - f(c.bAt), [0, 10], [0, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const box = (bg: string, fg: string): React.CSSProperties => ({width: 470, background: bg, color: fg, borderRadius: 22, padding: '24px 28px', boxShadow: '0 20px 50px rgba(10,20,45,0.35)', fontFamily: FONT});
  return (
    <>
      <div style={{position: 'absolute', left: 70, top: 220, transform: `translateX(${(1 - a) * -600}px)`, opacity: interpolate(b, [0, 1], [1, 0.75])}}>
        <div style={box('#E5E1D8', '#5B6275')}>
          <div style={{fontSize: 24, fontWeight: 800, letterSpacing: 2, textTransform: 'uppercase'}}>✕ Qualsevol</div>
          <div style={{fontSize: 58, fontWeight: 800, position: 'relative', display: 'inline-block'}}>{c.a}
            <div style={{position: 'absolute', left: 0, top: '52%', height: 6, width: `${strike}%`, background: C.orange}} />
          </div>
          <div style={{fontSize: 26, fontWeight: 500}}>{c.aSub}</div>
        </div>
      </div>
      <div style={{position: 'absolute', right: 70, top: 220, transform: `translateX(${(1 - b) * 600}px) scale(${0.9 + 0.1 * b})`}}>
        <div style={box(C.navy, C.white)}>
          <div style={{fontSize: 24, fontWeight: 800, letterSpacing: 2, textTransform: 'uppercase', color: C.gold}}>✓ Nosaltres</div>
          <div style={{fontSize: 52, fontWeight: 800, lineHeight: 1.05}}>{c.b}</div>
          <div style={{fontSize: 26, fontWeight: 500, marginTop: 8}}>{c.bSub}</div>
        </div>
      </div>
    </>
  );
};

const Timeline: React.FC<{c: any}> = ({c}) => {
  const frame = useCurrentFrame();
  const [m1, m2] = c.items;
  const line = interpolate(frame, [f(m2[2]) - 10, f(m2[2])], [0, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const node = (it: any, x: number) => {
    const e = spring({frame: frame - f(it[2]), fps: FPS, config: {damping: 10}});
    return (
      <div style={{position: 'absolute', left: x, top: 0, transform: `translateX(-50%) scale(${e})`, textAlign: 'center', fontFamily: FONT, width: 320}}>
        <div style={{width: 46, height: 46, borderRadius: 23, background: C.orange, border: `6px solid ${C.cream}`, margin: '0 auto'}} />
        <div style={{color: C.white, fontWeight: 800, fontSize: 52, marginTop: 8, textShadow: '0 3px 0 rgba(10,20,45,0.8)'}}>{it[0]}</div>
        <div style={{color: C.cream, fontWeight: 700, fontSize: 28, textShadow: '0 2px 0 rgba(10,20,45,0.8)'}}>{it[1]}</div>
      </div>
    );
  };
  return (
    <div style={{position: 'absolute', right: 80, top: 230, width: 560, height: 200}}>
      <div style={{position: 'absolute', left: 90, top: 20, height: 8, width: 380, background: 'rgba(255,255,255,0.3)', borderRadius: 4}}>
        <div style={{height: 8, width: `${line}%`, background: C.orange, borderRadius: 4}} />
      </div>
      {node(m1, 90)}
      {node(m2, 470)}
    </div>
  );
};

const ODS_COL: Record<number, string> = {10: '#DD1367', 11: '#FD9D24', 12: '#BF8B2E', 15: '#56C02B'};
const Ods: React.FC<{c: any}> = ({c}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{position: 'absolute', right: 60, top: 170, display: 'grid', gridTemplateColumns: '230px 230px', gap: 18, fontFamily: FONT}}>
      {c.items.map(([n, label, at]: [number, string, number], i: number) => {
        const e = spring({frame: frame - f(at), fps: FPS, config: {damping: 10, mass: 0.5}});
        return (
          <div key={i} style={{width: 230, height: 230, background: ODS_COL[n], borderRadius: 18, color: C.white, padding: 18, boxSizing: 'border-box',
            transform: `scale(${e}) rotate(${(1 - e) * -12}deg)`, boxShadow: '0 14px 34px rgba(10,20,45,0.35)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between'}}>
            <div style={{fontSize: 22, fontWeight: 800, letterSpacing: 2}}>ODS</div>
            <div style={{fontSize: 86, fontWeight: 800, lineHeight: 0.9}}>{n}</div>
            <div style={{fontSize: 24, fontWeight: 700, lineHeight: 1.1}}>{label}</div>
          </div>
        );
      })}
    </div>
  );
};

const Callout: React.FC<{c: any}> = ({c}) => {
  const map: Record<string, React.FC<{c: any}>> = {card: Card, chips: Chips, list: CheckList, steps: Steps, badge: Badge, vs: Vs, timeline: Timeline, ods: Ods, lower: Lower};
  const Comp = map[c.type];
  return Comp ? <Out dur={f(c.dur)}><Comp c={c} /></Out> : null;
};

const Lower: React.FC<{c: any}> = ({c}) => {
  const frame = useCurrentFrame();
  const bar = spring({frame, fps: FPS, config: {damping: 16}});
  const txt = spring({frame: frame - 6, fps: FPS, config: {damping: 14}});
  return (
    <div style={{position: 'absolute', left: 70, bottom: 230, fontFamily: FONT}}>
      <div style={{height: 8, width: 520 * bar, background: C.orange, borderRadius: 4}} />
      <div style={{overflow: 'hidden'}}>
        <div style={{transform: `translateY(${(1 - txt) * 110}%)`, background: C.navy, color: C.white, fontWeight: 800, fontSize: 46, padding: '10px 22px'}}>{c.title}</div>
      </div>
      <div style={{overflow: 'hidden'}}>
        <div style={{transform: `translateY(${(1 - txt) * -110}%)`, background: C.cream, color: C.navy, fontWeight: 700, fontSize: 28, padding: '8px 22px', display: 'inline-block'}}>{c.sub}</div>
      </div>
    </div>
  );
};

const Callouts: React.FC<{scene: Scene}> = ({scene}) => (
  <>
    {(scene.callouts as any[]).filter((c) => c.type !== 'values').map((c, i) => (
      <Sequence key={i} from={f(c.at)} durationInFrames={Math.max(1, f(c.dur))} layout="none">
        <Callout c={c} />
      </Sequence>
    ))}
  </>
);

/* ---------- Escenas ---------- */
const Talk: React.FC<{scene: Scene}> = ({scene}) => (
  <AbsoluteFill style={{background: C.ink}}>
    <Camera scene={scene}>
      <OffthreadVideo src={staticFile(scene.media.file)} startFrom={f(scene.from)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </Camera>
    <Vignette />
  </AbsoluteFill>
);

const Phone: React.FC<{src: string; startFrom?: number; rate?: number; x: number; muted?: boolean; w?: number; h?: number; top?: number}> = ({src, startFrom = 0, rate = 1, x, muted = true, w = 500, h = 890, top = 90}) => {
  const frame = useCurrentFrame();
  const e = spring({frame, fps: FPS, config: {damping: 14}});
  const float = Math.sin(frame / 25) * 6;
  return (
    <div style={{position: 'absolute', left: x, top: top + float, width: w, height: h, borderRadius: 46, overflow: 'hidden', border: `12px solid ${C.ink}`,
      boxShadow: '0 40px 80px rgba(0,0,0,0.45)', transform: `translateY(${(1 - e) * 700}px) rotate(${(1 - e) * 8}deg)`}}>
      <OffthreadVideo src={staticFile(src)} startFrom={startFrom} playbackRate={rate} muted={muted} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </div>
  );
};

const BlurBg: React.FC<{src: string; rate?: number; tint?: string}> = ({src, rate = 1, tint = 'rgba(19,33,63,0.55)'}) => (
  <AbsoluteFill>
    <OffthreadVideo src={staticFile(src)} muted playbackRate={rate} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(40px) saturate(1.2)', transform: 'scale(1.2)'}} />
    <AbsoluteFill style={{background: tint}} />
  </AbsoluteFill>
);

const Kit: React.FC<{scene: Scene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const vAt = f(scene.videoAt);
  const kb = interpolate(frame, [0, vAt], [1.05, 1.22]);
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <Audio src={staticFile(scene.media.audio)} startFrom={f(scene.from)} />
      <Sequence durationInFrames={vAt + 10}>
        <Camera scene={{...scene, punch: []}}>
          <Img src={staticFile(scene.media.img)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${kb})`, transformOrigin: '45% 55%'}} />
        </Camera>
        <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(19,33,63,0.55), rgba(19,33,63,0) 55%)'}} />
      </Sequence>
      <Sequence from={vAt}>
        <BlurBg src={scene.media.video} />
        <Phone src={scene.media.video} x={1240} />
        <Flash />
      </Sequence>
    </AbsoluteFill>
  );
};

const Web: React.FC<{scene: Scene}> = ({scene}) => (
  <AbsoluteFill style={{background: C.navy}}>
    <Audio src={staticFile(scene.media.audio)} startFrom={f(scene.from)} />
    <AbsoluteFill style={{background: `radial-gradient(circle at 70% 50%, #2D4FB8 0%, ${C.navy} 45%, ${C.ink} 100%)`}} />
    <Phone src={scene.media.video} rate={scene.media.rate} x={1260} w={420} h={910} top={80} />
    <QrCard />
  </AbsoluteFill>
);

const QrCard: React.FC = () => {
  const e = useEnter(20, 12);
  return (
    <div style={{position: 'absolute', left: 820, top: 560, transform: `scale(${e}) rotate(-6deg)`, background: C.white, padding: 14, borderRadius: 18, boxShadow: '0 20px 40px rgba(0,0,0,0.35)'}}>
      <Img src={staticFile('qr-kit.png')} style={{width: 220, height: 220, display: 'block'}} />
      <div style={{fontFamily: FONT, fontWeight: 800, color: C.navy, textAlign: 'center', fontSize: 24, marginTop: 6}}>Escaneja'm</div>
    </div>
  );
};

/* ---------- Intro: animación de logos Bemen FP → Arrels Compartides ---------- */
const Intro: React.FC<{scene: Scene}> = () => {
  const frame = useCurrentFrame();
  const cut = 56;
  const letters = 'BEMEN'.split('');
  const p1Out = interpolate(frame, [cut - 8, cut], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const ring = interpolate(frame, [0, 30], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const fp = spring({frame: frame - 22, fps: FPS, config: {damping: 9}});
  const logo = spring({frame: frame - cut, fps: FPS, config: {damping: 11, mass: 0.7}});
  const title = spring({frame: frame - cut - 10, fps: FPS, config: {damping: 14}});
  const sub = spring({frame: frame - cut - 22, fps: FPS, config: {damping: 14}});
  const zoomOut = interpolate(frame, [f(4.2) - 10, f(4.2)], [1, 1.4], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, #2D4FB8 0%, ${C.navy} 45%, ${C.ink} 100%)`, fontFamily: FONT, transform: `scale(${zoomOut})`}}>
      {frame < cut && (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: p1Out, transform: `scale(${1 + (1 - p1Out) * 0.3})`}}>
          <svg width="900" height="900" style={{position: 'absolute'}}>
            <circle cx="450" cy="450" r="330" fill="none" stroke={C.orange} strokeWidth="10" strokeDasharray={2 * Math.PI * 330} strokeDashoffset={(1 - ring) * 2 * Math.PI * 330} strokeLinecap="round" transform="rotate(-90 450 450)" />
          </svg>
          <div style={{display: 'flex', gap: 6}}>
            {letters.map((l, i) => {
              const e = spring({frame: frame - i * 3, fps: FPS, config: {damping: 10, mass: 0.5}});
              return <span key={i} style={{fontSize: 190, fontWeight: 800, color: C.white, display: 'inline-block', transform: `translateY(${(1 - e) * 160}px)`, opacity: e, letterSpacing: -4}}>{l}</span>;
            })}
          </div>
          <div style={{position: 'absolute', top: 620, background: C.orange, color: C.white, fontWeight: 800, fontSize: 70, padding: '4px 30px', borderRadius: 14, transform: `scale(${fp}) rotate(${(1 - fp) * -20}deg)`}}>FP</div>
        </AbsoluteFill>
      )}
      {frame >= cut - 2 && (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
          <Img src={staticFile('logo-mark-white-256.png')} style={{width: 230, transform: `scale(${logo}) rotate(${(1 - logo) * -90}deg)`, marginBottom: 20}} />
          <div style={{overflow: 'hidden'}}>
            <div style={{fontSize: 120, fontWeight: 800, color: C.white, transform: `translateY(${(1 - title) * 110}%)`, letterSpacing: -3}}>Arrels Compartides</div>
          </div>
          <div style={{fontFamily: HAND, fontSize: 64, color: C.gold, opacity: sub, transform: `translateY(${(1 - sub) * 30}px)`}}>Bemen FP · Repte Fundació Maresme</div>
        </AbsoluteFill>
      )}
      <Flash />
    </AbsoluteFill>
  );
};

/* ---------- Cierre ---------- */
const Final: React.FC<{scene: Scene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const vals = scene.callouts.find((c: any) => c.type === 'values') as any;
  const sAt = f(scene.sloganAt);
  const tAt = f(scene.thanksAt);
  const img = spring({frame, fps: FPS, config: {damping: 16}});
  const slogan = spring({frame: frame - sAt, fps: FPS, config: {damping: 11}});
  const thanks = spring({frame: frame - tAt, fps: FPS, config: {damping: 13}});
  const valsOut = interpolate(frame, [sAt - 8, sAt], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const kb = interpolate(frame, [0, f(scene.dur)], [1, 1.12]);
  return (
    <AbsoluteFill style={{background: C.cream, fontFamily: FONT}}>
      <Audio src={staticFile(scene.media.audio)} startFrom={f(scene.from)} />
      <div style={{position: 'absolute', left: 0, top: 0, width: 860, height: 1080, overflow: 'hidden', transform: `translateX(${(1 - img) * -860}px)`}}>
        <Img src={staticFile(scene.media.img)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${kb})`, objectPosition: '40% 50%'}} />
      </div>
      <div style={{position: 'absolute', left: 940, top: 120, width: 900}}>
        <div style={{opacity: valsOut}}>
          <div style={{color: C.orange, fontWeight: 800, fontSize: 30, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 22}}>Els nostres valors</div>
          {vals.items.map(([v, at]: [string, number], i: number) => {
            const e = spring({frame: frame - f(at), fps: FPS, config: {damping: 11, mass: 0.5}});
            return <div key={i} style={{display: 'inline-block', margin: '0 16px 18px 0', background: C.navy, color: C.white, fontWeight: 800, fontSize: 46, padding: '12px 26px', borderRadius: 16,
              textTransform: 'capitalize', transform: `scale(${e})`, opacity: e}}>{v}</div>;
          })}
        </div>
        {frame >= sAt - 2 && (
          <div style={{position: 'absolute', top: 60, left: 0, width: 900, textAlign: 'center'}}>
            <Img src={staticFile('logo-mark-512.png')} style={{width: 200, transform: `scale(${slogan}) rotate(${(1 - slogan) * 60}deg)`}} />
            <div style={{fontSize: 92, fontWeight: 800, color: C.navy, letterSpacing: -2, marginTop: 10, transform: `scale(${0.7 + 0.3 * slogan})`, opacity: slogan}}>Arrels Compartides</div>
            <div style={{fontFamily: HAND, fontSize: 96, color: C.orange, transform: `translateY(${(1 - slogan) * 40}px)`, opacity: slogan}}>«Arrels que fan créixer»</div>
            <div style={{marginTop: 40, opacity: thanks, transform: `translateY(${(1 - thanks) * 30}px)`}}>
              <div style={{fontSize: 52, fontWeight: 800, color: C.ink}}>Gràcies per la vostra atenció</div>
              <div style={{fontSize: 30, fontWeight: 700, color: C.navy, marginTop: 10}}>Bemen FP · Fundació Maresme</div>
              <div style={{display: 'inline-block', marginTop: 24, background: C.ink, color: C.white, border: `3px solid ${C.gold}`, borderRadius: 12, padding: '8px 18px', fontWeight: 800, fontSize: 26}}>+18 · Consum responsable</div>
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

const SceneView: React.FC<{scene: Scene}> = ({scene}) => {
  const t = scene.media.type;
  const dark = t !== 'final';
  return (
    <AbsoluteFill>
      {t === 'intro' && <Intro scene={scene} />}
      {t === 'talk' && <Talk scene={scene} />}
      {t === 'kit' && <Kit scene={scene} />}
      {t === 'web' && <Web scene={scene} />}
      {t === 'final' && <Final scene={scene} />}
      {t !== 'intro' && <Callouts scene={scene} />}
      {dark && <SectionTag scene={scene} />}
      {t !== 'intro' && <Captions scene={scene} />}
      {t !== 'intro' && <Flash />}
    </AbsoluteFill>
  );
};

/* ---------- SFX ---------- */
const Sfx: React.FC = () => {
  const ev: {at: number; src: string; vol: number}[] = [];
  ev.push({at: 0, src: 'riser.wav', vol: 0.5}, {at: 1.8, src: 'boom.wav', vol: 0.9}, {at: 1.85, src: 'whoosh.wav', vol: 0.6});
  for (const s of data.scenes as Scene[]) {
    if (s.start > 0) ev.push({at: s.start - 0.15, src: 'whoosh.wav', vol: 0.7});
    for (const c of s.callouts as any[]) {
      ev.push({at: s.start + c.at, src: 'pop.wav', vol: 0.35});
      if (['list', 'steps', 'ods', 'values'].includes(c.type)) for (const it of c.items) ev.push({at: s.start + (c.type === 'values' ? 0 : c.at) + it[it.length - 1], src: 'tick.wav', vol: 0.5});
      if (c.type === 'vs') ev.push({at: s.start + c.at + c.bAt, src: 'ding.wav', vol: 0.35});
    }
    for (const p of (s.punch || []) as number[]) ev.push({at: s.start + p, src: 'boom.wav', vol: 0.25});
    if (s.sloganAt) ev.push({at: s.start + s.sloganAt, src: 'ding.wav', vol: 0.5});
  }
  return (
    <>
      {ev.map((e, i) => (
        <Sequence key={i} from={Math.max(0, f(e.at))} durationInFrames={45} layout="none">
          <Audio src={staticFile('sfx/' + e.src)} volume={e.vol} />
        </Sequence>
      ))}
    </>
  );
};

export const Main: React.FC = () => {
  const {durationInFrames} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: C.ink}}>
      {(data.scenes as Scene[]).map((s) => (
        <Sequence key={s.id} from={f(s.start)} durationInFrames={f(s.dur)} name={s.id}>
          <SceneView scene={s} />
        </Sequence>
      ))}
      <Sfx />
      <Audio src={staticFile('audio/pad.m4a')} volume={(fr) => interpolate(fr, [0, 30, durationInFrames - 60, durationInFrames], [0, 0.16, 0.16, 0], {extrapolateRight: 'clamp'})} />
      <Progress />
    </AbsoluteFill>
  );
};
