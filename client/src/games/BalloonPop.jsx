import { useState } from 'react';
import Phaser from 'phaser';
import { Win, pick, shuffle } from './shared';
import { PhaserStage, textStyle } from './phaser';
import { sfx, speak } from '../lib';

const POOL = [...'ABCDEFGHJKLMNPRSTU', ...'123456789'];
const COLORS = [0xff5a7a, 0xffb400, 0x2bb673, 0x2f7de1, 0x9b5de5];

function makeScene(onWin) {
  return class extends Phaser.Scene {
    create() {
      this.score = 0;
      this.balloons = [];
      this.header = this.add.text(240, 36, '', textStyle(36)).setOrigin(0.5).setDepth(5);
      this.counter = this.add.text(240, 78, '0 / 8', textStyle(22)).setOrigin(0.5).setDepth(5);
      this.newTarget();
      this.time.addEvent({ delay: 750, loop: true, callback: this.spawn, callbackScope: this });
    }
    newTarget() {
      this.target = pick(POOL.filter((c) => c !== this.target));
      this.header.setText(`Pop the ${this.target}`);
      speak(`Pop ${this.target}`);
      this.sinceTarget = 9;
    }
    spawn() {
      // Guarantee the wanted balloon shows up often.
      const wanted = this.sinceTarget >= 2 || Math.random() < 0.3;
      this.sinceTarget = wanted ? 0 : this.sinceTarget + 1;
      const char = wanted ? this.target : pick(shuffle(POOL).filter((c) => c !== this.target));
      const color = pick(COLORS);
      const g = this.add.graphics();
      g.lineStyle(3, 0x23306b).lineBetween(0, 56, 0, 100);
      g.fillStyle(color).fillEllipse(0, 0, 92, 112).fillTriangle(-8, 62, 8, 62, 0, 52);
      g.fillStyle(0xffffff, 0.45).fillEllipse(-20, -24, 18, 30);
      const label = this.add.text(0, 0, char, textStyle(48, '#ffffff')).setOrigin(0.5).setStroke('#23306b', 6);
      const b = this.add.container(Phaser.Math.Between(60, 420), 720, [g, label]).setSize(100, 120).setInteractive();
      b.char = char;
      b.speed = Phaser.Math.Between(75, 125);
      b.on('pointerdown', () => this.tap(b));
      this.balloons.push(b);
    }
    tap(b) {
      if (b.char !== this.target) {
        sfx.oops();
        this.tweens.add({ targets: b, angle: { from: -15, to: 15 }, yoyo: true, duration: 80, onComplete: () => b.setAngle?.(0) });
        return;
      }
      sfx.good();
      for (let i = 0; i < 12; i += 1) {
        const dot = this.add.circle(b.x, b.y, 8, pick(COLORS));
        this.tweens.add({ targets: dot, x: b.x + Math.cos(i / 2) * 90, y: b.y + Math.sin(i / 2) * 90, alpha: 0, duration: 450, onComplete: () => dot.destroy() });
      }
      this.balloons = this.balloons.filter((x) => x !== b);
      b.destroy();
      this.score += 1;
      this.counter.setText(`${this.score} / 8`);
      if (this.score >= 8) { this.scene.pause(); onWin(); } else this.newTarget();
    }
    update(_, delta) {
      this.balloons = this.balloons.filter((b) => {
        b.y -= (b.speed * delta) / 1000;
        if (b.y > -80) return true;
        b.destroy();
        return false;
      });
    }
  };
}

export default function BalloonPop() {
  const [won, setWon] = useState(false);
  const [scene, setScene] = useState(() => makeScene(() => setWon(true)));
  if (won) return <Win again={() => { setWon(false); setScene(() => makeScene(() => setWon(true))); }} />;
  return <PhaserStage scene={scene} label="Balloon popping game" />;
}
