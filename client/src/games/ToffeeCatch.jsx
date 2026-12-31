import { useState } from 'react';
import Phaser from 'phaser';
import { Win, pick } from './shared';
import { PhaserStage, textStyle } from './phaser';
import { sfx } from '../lib';

const TREATS = ['🍬', '🍭', '🍎', '🍌', '🍓', '🍪'];
const GOAL = 12;

// No losing: missed treats simply disappear.
function makeScene(onWin) {
  return class extends Phaser.Scene {
    preload() { this.load.image('toffee', '/mascot/wave.webp'); }
    create() {
      this.score = 0;
      this.add.ellipse(240, 660, 640, 140, 0x7fcf5b);
      this.hero = this.physics.add.image(240, 545, 'toffee');
      this.hero.setScale(160 / this.hero.height);
      this.hero.body.setAllowGravity(false);
      this.counter = this.add.text(240, 40, `0 / ${GOAL}`, textStyle(40)).setOrigin(0.5).setDepth(5);
      this.treats = this.physics.add.group();
      this.physics.add.overlap(this.hero, this.treats, (_, t) => this.catch(t));
      this.targetX = 240;
      const move = (p) => { this.targetX = Phaser.Math.Clamp(p.x, 50, 430); };
      this.input.on('pointermove', move);
      this.input.on('pointerdown', move);
      this.keys = this.input.keyboard.createCursorKeys();
      this.time.addEvent({ delay: 850, loop: true, callback: () => {
        const t = this.add.text(Phaser.Math.Between(40, 440), -30, pick(TREATS), { fontSize: '48px', padding: { y: 8 } }).setOrigin(0.5);
        this.treats.add(t);
        t.body.setVelocityY(Phaser.Math.Between(150, 220));
      } });
    }
    catch(t) {
      t.destroy();
      sfx.pop();
      this.score += 1;
      this.counter.setText(`${this.score} / ${GOAL}`);
      this.tweens.add({ targets: this.counter, scale: { from: 1.5, to: 1 }, duration: 250 });
      if (this.score >= GOAL) { this.scene.pause(); onWin(); }
    }
    update(_, delta) {
      if (this.keys.left.isDown) this.targetX = Math.max(50, this.targetX - delta * 0.5);
      if (this.keys.right.isDown) this.targetX = Math.min(430, this.targetX + delta * 0.5);
      this.hero.x = Phaser.Math.Linear(this.hero.x, this.targetX, 0.18);
      this.treats.getChildren().slice().forEach((t) => { if (t.y > 700) t.destroy(); });
    }
  };
}

export default function ToffeeCatch() {
  const [won, setWon] = useState(false);
  const [scene, setScene] = useState(() => makeScene(() => setWon(true)));
  if (won) return <Win text="Yummy! Great catching!" again={() => { setWon(false); setScene(() => makeScene(() => setWon(true))); }} />;
  return <PhaserStage scene={scene} label="Catch the treats. Move with finger, mouse or arrow keys." />;
}
