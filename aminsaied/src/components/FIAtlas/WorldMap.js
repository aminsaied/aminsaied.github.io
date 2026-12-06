import React, {useEffect, useRef, useState} from 'react';
import {chapters, chapterLevels, levelById} from './content.mjs';
import {isUnlocked} from './progress.mjs';
import styles from './styles.module.css';

const gates = chapters.map((_, index) => 100 + index * 760 / (chapters.length - 1));
const platforms = [{left: 322, right: 390, y: 149}, {left: 594, right: 650, y: 132}];
const ground = 200;

function Tree({x, y = ground, color = '#517e69'}) {
  return <g transform={`translate(${x} ${y})`} shapeRendering="crispEdges">
    <path d="M-4 0V-37H4V0" fill="#b0a078" />
    <path d="M-27-25V-42H-18V-58H-9V-70H9V-58H18V-42H27V-25Z" fill={color} />
    <path d="M-18-42H-9V-58H0V-66H-9V-58H-18Z" fill="#91b58a" opacity=".55" />
  </g>;
}

export default function WorldMap({progress, ready, open}) {
  const chapterIndex = chapters.findIndex((chapter) => chapter.id === levelById[progress.active].chapter);
  const startX = gates[chapterIndex] - 70;
  const [focused, setFocused] = useState(false);
  const [position, setPosition] = useState({x: startX, y: ground, facing: 1});
  const motion = useRef({x: startX, y: ground, vy: 0, facing: 1, grounded: true});
  const keys = useRef(new Set());
  const near = gates.findIndex((x) => Math.abs(position.x - x) < 60);
  function chapterEntry(index) {
    const missions = chapterLevels(chapters[index].id);
    return missions.find((level) => !Object.hasOwn(progress.completed, level.id) && isUnlocked(progress, level.id))
      ?? missions.find((level) => isUnlocked(progress, level.id));
  }

  useEffect(() => {
    if (!focused) return undefined;
    let frame;
    let previous;
    const tick = (time) => {
      const dt = previous === undefined ? 0 : Math.min((time - previous) / 1000, 0.035);
      previous = time;
      const player = motion.current;
      const direction = Number(keys.current.has('right')) - Number(keys.current.has('left'));
      if (direction) player.facing = direction;
      player.x = Math.max(20, Math.min(940, player.x + direction * 190 * dt));
      const oldY = player.y;
      player.vy += 980 * dt;
      player.y += player.vy * dt;
      player.grounded = false;
      for (const platform of [...platforms, {left: 0, right: 960, y: ground}]) {
        if (player.x >= platform.left && player.x <= platform.right
            && oldY <= platform.y && player.y >= platform.y && player.vy >= 0) {
          player.y = platform.y; player.vy = 0; player.grounded = true;
          break;
        }
      }
      setPosition({x: player.x, y: player.y, facing: player.facing});
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {cancelAnimationFrame(frame); keys.current.clear();};
  }, [focused]);

  function enterChapter(index) {
    const next = chapterEntry(index);
    if (ready && next) open(next.id);
  }

  function keyDown(event) {
    if (event.target !== event.currentTarget) return;
    const key = event.key.toLowerCase();
    if (['arrowleft', 'arrowright', 'arrowup', ' ', 'a', 'd', 'w', 'enter'].includes(key)) event.preventDefault();
    if (key === 'arrowleft' || key === 'a') keys.current.add('left');
    if (key === 'arrowright' || key === 'd') keys.current.add('right');
    if (['arrowup', ' ', 'w'].includes(key) && motion.current.grounded && !event.repeat) {
      motion.current.vy = -400; motion.current.grounded = false;
    }
    if (key === 'enter' && near !== -1) enterChapter(near);
  }

  return <section className={styles.mapSection} aria-label="The FI overworld">
    <div className={styles.mapHeading}><span><span className={styles.liveDot} /> WORLD 01 / THE FI ISLANDS</span>
      <span>{chapters.length} chapters. One growing toolkit.</span></div>
    <div className={styles.mapScene} tabIndex={ready ? 0 : -1} role="group"
      aria-label="Optional keyboard world map. Left and right to move, Space to jump, Enter near a portal to enter. Chapter buttons provide the same access."
      onFocus={(event) => {if (event.target === event.currentTarget) setFocused(true);}}
      onBlur={() => {setFocused(false); keys.current.clear();}}
      onKeyDown={keyDown} onKeyUp={(event) => {
        if (['ArrowLeft', 'a', 'A'].includes(event.key)) keys.current.delete('left');
        if (['ArrowRight', 'd', 'D'].includes(event.key)) keys.current.delete('right');
      }}>
      <svg viewBox="0 0 960 224" preserveAspectRatio="none" aria-hidden="true" className={styles.landscape}>
        <g fill="#ead9af" opacity=".6">
          {[[40, 28], [116, 53], [286, 26], [355, 53], [531, 23], [687, 37], [847, 20], [920, 70]].map(([x, y]) =>
            <rect key={x} x={x} y={y} width="2" height="2" />)}
        </g>
        <path d="M0 169H38V147H70V127H112V145H150V171H262V159H300V125H330V97H360V75H399V113H425V139H460V181H560V150H580V129H608V100H635V73H661V104H691V135H720V166H834V136H859V115H895V143H930V168H960V224H0Z" fill="#344e53" />
        <path d="M0 191H52V176H94V190H210V181H277V170H300V153H331V134H350V116H378V148H410V175H470V186H530V172H571V167H615V151H649V157H674V180H752V172H807V182H857V160H887V149H920V176H960V224H0Z" fill="#45635d" />
        <Tree x={54} /><Tree x={122} y={ground} color="#638d75" /><Tree x={885} color="#688575" /><Tree x={929} />
        {platforms.map((p) => <g key={p.left} shapeRendering="crispEdges">
          <path d={`M${p.left} ${p.y}h${p.right - p.left}v10h-8v8h-${p.right - p.left - 16}v-8h-8z`} fill="#8a8270" />
          <rect x={p.left - 3} y={p.y - 4} width={p.right - p.left + 6} height="6" fill="#a7b08b" />
          <path d={`M${(p.left + p.right) / 2 - 5} ${p.y - 22}l5-6 5 6-5 6z`} fill="#f0c473" />
        </g>)}
        <path d="M0 200H960V224H0Z" fill="#647a64" />
        <path d="M0 204H960V224H0Z" fill="#3b5148" />
        <path d="M0 214H960" stroke="#8aa17e" strokeDasharray="12 18" opacity=".25" />
        {gates.map((x, i) => {
          const unlocked = Boolean(chapterEntry(i));
          return <g key={x} transform={`translate(${x} 200)`} shapeRendering="crispEdges" opacity={unlocked ? 1 : .5}>
            <path d="M-34 0V-62H-26V-77H-15V-84H15V-77H26V-62H34V0H23V-57H15V-66H-15V-57H-23V0Z" fill={['#b3c7a0', '#98b7c9', '#d9bd84'][i % 3]} />
            <path d="M-23 0V-57H-15V-66H15V-57H23V0Z" fill={unlocked ? ['#426e5e', '#3d5d71', '#776340'][i % 3] : '#33474a'} />
            <path d="M-17-4V-54H-11V-61H11" fill="none" stroke="#f7e2ac" opacity={unlocked ? .6 : .15} strokeWidth="2" />
            <rect x="-40" y="-3" width="80" height="3" fill="#dac49a" />
            <text x="0" y="-31" textAnchor="middle" className={styles.diagramLabel}>{chapters[i].number}</text>
          </g>;
        })}
        <g transform={`translate(${position.x} ${position.y})`} data-avatar-x={Math.round(position.x)} data-avatar-y={Math.round(position.y)} shapeRendering="crispEdges">
          <ellipse cx="0" cy="0" rx="11" ry="2" fill="#172c2d" opacity=".5" />
          <g transform={`scale(${position.facing} 1)`}>
            <path d="M-7-26H6V-22H9V-18H-9V-22H-7Z" fill="#f2bb6a" />
            <rect x="-5" y="-18" width="10" height="8" fill="#ffe1b0" />
            <rect x="3" y="-16" width="2" height="2" fill="#20363b" />
            <path d="M-7-10H6V-3H-6Z" fill="#d97957" /><rect x="-10" y="-10" width="4" height="8" fill="#edd3a1" />
            <path d="M-6-3H-1V0H-7ZM2-3H6V0H1Z" fill="#22383e" />
          </g>
        </g>
      </svg>
      <div className={styles.portalLabels}>
        {chapters.map((chapter, i) => {
          const missions = chapterLevels(chapter.id);
          const unlocked = Boolean(chapterEntry(i));
          const count = missions.filter((level) => Object.hasOwn(progress.completed, level.id)).length;
          return <button type="button" key={chapter.id}
            disabled={!ready || !unlocked} onClick={() => enterChapter(i)} data-portal={chapter.id}
            title={unlocked ? `Enter ${chapter.title}` : 'Finish the earlier discoveries to enter'}>
            <span>{chapter.number} / {chapter.symbol}</span><strong>{chapter.title}</strong>
            <small>{unlocked ? `${count} / ${missions.length} explored` : 'Not yet unlocked'}</small>
          </button>;
        })}
      </div>
    </div>
    <div className={styles.mapLegend}>
      <span><kbd>&larr;</kbd> <kbd>&rarr;</kbd> move <kbd>Space</kbd> jump <kbd>Enter</kbd> enter <span className={styles.desktopHint}>· click the landscape to play</span></span>
      <span role="status">{focused && near >= 0 ? `${chapters[near].title}: ${chapterEntry(near) ? 'press Enter' : 'finish the earlier discoveries first'}` : 'Or choose a chapter above. No jumping required.'}</span>
    </div>
  </section>;
}
