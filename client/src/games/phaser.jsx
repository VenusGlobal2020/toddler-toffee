import { useEffect, useRef } from 'react';
import Phaser from 'phaser';

export function PhaserStage({ scene, label }) {
  const host = useRef(null);
  useEffect(() => {
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: host.current,
      width: 480,
      height: 640,
      backgroundColor: '#bfe8ff',
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_HORIZONTALLY },
      physics: { default: 'arcade' },
      audio: { noAudio: true },
      scene,
    });
    return () => game.destroy(true);
  }, [scene]);
  return <div ref={host} role="application" aria-label={label} className="mx-auto aspect-[3/4] max-h-[75vh] w-full max-w-[480px] touch-none [&>canvas]:rounded-2xl" />;
}

export const textStyle = (size, color = '#23306b') => ({ fontFamily: 'Lilita One, sans-serif', fontSize: `${size}px`, color, align: 'center' });
