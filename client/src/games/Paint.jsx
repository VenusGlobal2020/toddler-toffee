import { useEffect, useRef, useState } from 'react';
import { FaEraser, FaTrash, FaDownload, FaStar, FaHeart, FaPaintbrush } from 'react-icons/fa6';
import toast from 'react-hot-toast';
import { sfx } from '../lib';

const COLORS = ['#e5383b', '#ff8a3d', '#ffd23f', '#2bb673', '#2f7de1', '#8e5bd9', '#ff6fa5', '#3b2a20'];

export default function Paint() {
  const canvas = useRef(null);
  const last = useRef(null);
  const [color, setColor] = useState(COLORS[0]);
  const [tool, setTool] = useState('brush');
  const clear = () => {
    const c = canvas.current.getContext('2d');
    c.fillStyle = '#fff';
    c.fillRect(0, 0, 900, 650);
  };
  useEffect(clear, []);

  const at = (e) => {
    const r = canvas.current.getBoundingClientRect();
    return [((e.clientX - r.left) * 900) / r.width, ((e.clientY - r.top) * 650) / r.height];
  };
  const stroke = (from, to) => {
    const c = canvas.current.getContext('2d');
    c.strokeStyle = tool === 'eraser' ? '#fff' : color;
    c.lineWidth = tool === 'eraser' ? 56 : 20;
    c.lineCap = 'round';
    c.beginPath(); c.moveTo(...from); c.lineTo(...to); c.stroke();
  };
  const stamp = ([x, y]) => {
    const c = canvas.current.getContext('2d');
    c.fillStyle = color;
    c.font = '90px sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(tool === 'star' ? '★' : '♥', x, y);
    sfx.pop();
  };
  const down = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = at(e);
    if (tool === 'star' || tool === 'heart') return stamp(p);
    last.current = p;
    stroke(p, p);
  };
  const move = (e) => {
    if (!last.current) return;
    const p = at(e);
    stroke(last.current, p);
    last.current = p;
  };
  const up = () => { last.current = null; };
  const save = () => {
    const a = document.createElement('a');
    a.href = canvas.current.toDataURL('image/png');
    a.download = 'my-toffee-art.png';
    a.click();
    toast.success('Your art is saved!');
  };
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex flex-wrap justify-center gap-2">
        {COLORS.map((c) => <button key={c} onClick={() => { setColor(c); if (tool === 'eraser') setTool('brush'); }} className={`size-10 cursor-pointer rounded-full border-[3px] border-ink transition ${color === c ? 'scale-125' : ''}`} style={{ background: c }} aria-label={`Colour ${c}`} aria-pressed={color === c} />)}
      </div>
      <canvas ref={canvas} width="900" height="650" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} className="card w-full touch-none !rounded-2xl" aria-label="Drawing board" />
      <div className="flex flex-wrap justify-center gap-2">
        {[['brush', FaPaintbrush], ['star', FaStar], ['heart', FaHeart], ['eraser', FaEraser]].map(([k, Icon]) => <button key={k} className={`btn btn-sm ${tool === k ? 'btn-sun' : ''}`} onClick={() => setTool(k)} aria-label={k} aria-pressed={tool === k}><Icon /></button>)}
        <button className="btn btn-sm" onClick={clear}><FaTrash aria-hidden="true" /> Clear</button>
        <button className="btn btn-sm btn-accent" onClick={save}><FaDownload aria-hidden="true" /> Save</button>
      </div>
    </div>
  );
}
