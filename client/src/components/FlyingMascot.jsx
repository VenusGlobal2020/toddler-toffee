import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import './flying-mascot.css';

// Horizontal lanes (% of screen width). Toffee moves to the next one after each flight.
const LANES = [82, 8, 66, 24, 45];

function Flight() {
  const [trip, setTrip] = useState(0);
  return (
    <div
      className="flyer"
      aria-hidden="true"
      style={{ left: `${LANES[trip % LANES.length]}%` }}
      onAnimationIteration={(e) => { if (e.target === e.currentTarget) setTrip((t) => t + 1); }}
    >
      <div className="flyer-sway">
        <span className="flyer-star flyer-star-1">✦</span>
        <span className="flyer-star flyer-star-2">✦</span>
        <span className="flyer-star flyer-star-3">✦</span>
        <img src="/mascot/wave.webp" alt="" draggable="false" />
      </div>
    </div>
  );
}

// The key restarts the flight from the top on every page.
export default function FlyingMascot() {
  const { pathname } = useLocation();
  return <Flight key={pathname} />;
}
