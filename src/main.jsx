import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const WORLD = 2400;

function App() {
  const canvasRef = useRef(null);
  const keys = useRef({});
  const touch = useRef({ left: false, right: false, up: false, down: false });
  const [started, setStarted] = useState(false);
  const [hud, setHud] = useState({ health: 100, wanted: 0, cash: 1250, mode: 'FOOT', mission: 0 });
  const [cheatOpen, setCheatOpen] = useState(false);
  const [cheatText, setCheatText] = useState('');
  const [cheatMessage, setCheatMessage] = useState('');

  useEffect(() => {
    const down = (event) => {
      keys.current[event.code] = true;
      if (event.code === 'Backquote' && started) {
        event.preventDefault();
        setCheatOpen((value) => !value);
      }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyE', 'KeyF'].includes(event.code)) {
        event.preventDefault();
      }
    };
    const up = (event) => { keys.current[event.code] = false; };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [started]);

  useEffect(() => {
    if (!started) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animation;
    let last = performance.now();
    let hudTimer = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.floor(rect.width * devicePixelRatio);
      canvas.height = Math.floor(rect.height * devicePixelRatio);
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const player = { x: 1200, y: 1200, angle: -Math.PI / 2, speed: 0, radius: 10, health: 100, inCar: false, invulnerable: false, sprint: 115, superJump: false, armed: false };
    const car = { x: 1240, y: 1200, angle: -Math.PI / 2, speed: 0, radius: 20, type: 'sedan', fire: false };
    let wanted = 0;
    let cash = 1250;
    let mission = 0;
    let missionX = 410;
    let missionY = 760;

    const applyCheat = (code) => {
      const cheat = code.trim().toUpperCase();
      let message = '';

      if (cheat === 'PAINKILLER') {
        player.health = 200;
        player.invulnerable = true;
        message = 'Бессмертие';
      } else if (cheat === 'TURTLE') {
        player.invulnerable = false;
        player.health = Math.min(100, player.health);
        message = 'Защита снята';
      } else if (cheat === 'TOOLUP') {
        player.armed = true;
        player.health = 100;
        message = 'Оружейный набор';
      } else if (cheat === 'HIGHEX') {
        player.superJump = true;
        message = 'Сила прыжка включена';
      } else if (cheat === 'INCENDIARY') {
        car.fire = true;
        car.speed = 260;
        message = 'Огненный режим';
      } else if (cheat === 'LAWYERUP') {
        wanted = 0;
        message = 'Розыск снят';
      } else if (cheat === 'FUGITIVE') {
        wanted = 5;
        message = 'Максимальный розыск';
      } else if (cheat === 'CATCHME') {
        player.sprint = 210;
        message = 'Спринт включён';
      } else if (cheat === 'HOPTOIT') {
        player.superJump = true;
        player.y = Math.max(12, player.y - 90);
        message = 'Суперпрыжок';
      } else if (cheat === 'MAKEITRAIN') {
        cash += 250000;
        message = '+$250,000';
      } else if (cheat === 'COMET') {
        car.type = 'sports';
        car.x = player.x;
        car.y = player.y;
        car.angle = player.angle;
        car.speed = 180;
        player.inCar = true;
        message = 'Спортивный автомобиль';
      } else if (cheat === 'ROCKET') {
        car.type = 'rocket';
        car.x = player.x;
        car.y = player.y;
        car.angle = player.angle;
        car.speed = 320;
        player.inCar = true;
        message = 'Ракетный спорткар';
      } else if (cheat === 'BUZZOFF') {
        car.type = 'helicopter';
        car.x = player.x;
        car.y = player.y;
        car.angle = player.angle;
        player.inCar = true;
        message = 'Аэромобиль';
      } else if (cheat === 'BANDIT') {
        car.type = 'bike';
        car.x = player.x;
        car.y = player.y;
        car.angle = player.angle;
        player.inCar = true;
        message = 'Мотоцикл';
      } else if (cheat === 'VINEWOOD') {
        car.type = 'golf';
        car.x = player.x;
        car.y = player.y;
        car.angle = player.angle;
        player.inCar = true;
        message = 'Карт Vinewood';
      } else if (cheat === 'BARNSTORM') {
        car.type = 'plane';
        car.x = player.x;
        car.y = player.y;
        car.angle = player.angle;
        player.inCar = true;
        message = 'Самолёт';
      } else {
        message = 'Неизвестный код';
      }

      setCheatMessage(message);
      setCheatText('');
      setCheatOpen(false);
      window.setTimeout(() => setCheatMessage(''), 2200);
    };
    const onCheat = (event) => applyCheat(event.detail);
    window.addEventListener('liberton-cheat', onCheat);

    const roads = [
      { x: 0, y: 300, w: WORLD, h: 180 },
      { x: 0, y: 760, w: WORLD, h: 180 },
      { x: 0, y: 1220, w: WORLD, h: 180 },
      { x: 0, y: 1680, w: WORLD, h: 180 },
      { x: 310, y: 0, w: 180, h: WORLD },
      { x: 790, y: 0, w: 180, h: WORLD },
      { x: 1250, y: 0, w: 180, h: WORLD },
      { x: 1710, y: 0, w: 180, h: WORLD },
    ];

    const buildings = [];
    for (let gx = 0; gx < WORLD; gx += 230) {
      for (let gy = 0; gy < WORLD; gy += 230) {
        const roadCell = roads.some((r) => gx + 50 > r.x && gx < r.x + r.w && gy + 50 > r.y && gy < r.y + r.h);
        if (!roadCell) {
          buildings.push({ x: gx + 25, y: gy + 25, w: 155, h: 155, tone: 28 + ((gx + gy) / 230 % 3) * 5 });
        }
      }
    }

    const traffic = Array.from({ length: 16 }, (_, i) => {
      const horizontal = i % 2 === 0;
      return {
        horizontal,
        x: horizontal ? (i * 180) % WORLD : [400, 880, 1340, 1800][i % 4],
        y: horizontal ? [390, 850, 1310, 1770][i % 4] : (i * 210) % WORLD,
        angle: horizontal ? (i % 4 === 0 ? 0 : Math.PI) : (i % 3 === 0 ? Math.PI / 2 : -Math.PI / 2),
        speed: 35 + (i % 5) * 6,
        color: ['#9e3f3f', '#5b6975', '#9b8a58', '#3f5d74'][i % 4],
      };
    });

    const pedestrians = Array.from({ length: 24 }, (_, i) => ({
      x: [350, 830, 1290, 1750][i % 4] + (i % 3) * 35,
      y: (i * 137 + 260) % WORLD,
      angle: i * 1.7,
      speed: 12 + (i % 4) * 4,
    }));

    const police = [{ x: 680, y: 580, angle: 0 }, { x: 1540, y: 1460, angle: 0 }];

    const down = (code) => keys.current[code] || touch.current[
      code === 'KeyA' || code === 'ArrowLeft' ? 'left' :
      code === 'KeyD' || code === 'ArrowRight' ? 'right' :
      code === 'KeyW' || code === 'ArrowUp' ? 'up' :
      code === 'KeyS' || code === 'ArrowDown' ? 'down' : ''
    ];

    const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

    const enterExit = () => {
      if (player.inCar) {
        const side = car.angle;
        player.x = car.x + Math.cos(side + Math.PI / 2) * 36;
        player.y = car.y + Math.sin(side + Math.PI / 2) * 36;
        player.inCar = false;
      } else if (distance(player, car) < 55) {
        player.inCar = true;
        player.x = car.x;
        player.y = car.y;
      }
    };

    let enterPressed = false;
    const loop = (time) => {
      const dt = Math.min((time - last) / 1000, 0.035);
      last = time;

      if ((keys.current.KeyE || keys.current.KeyF) && !enterPressed) enterExit();
      enterPressed = Boolean(keys.current.KeyE || keys.current.KeyF);

      if (player.inCar) {
        const forward = down('KeyW') || down('ArrowUp');
        const reverse = down('KeyS') || down('ArrowDown');
        const accelerating = forward && (keys.current.ShiftLeft || keys.current.ShiftRight);
        if (forward) car.speed += (accelerating ? 220 : 150) * dt;
        else if (reverse) car.speed -= 100 * dt;
        else car.speed *= Math.pow(0.985, dt * 60);
        car.speed = clamp(car.speed, -85, accelerating ? 420 : 310);
        if (down('KeyA') || down('ArrowLeft')) car.angle -= 1.8 * dt * (car.speed >= 0 ? 1 : -1);
        if (down('KeyD') || down('ArrowRight')) car.angle += 1.8 * dt * (car.speed >= 0 ? 1 : -1);
        car.x = clamp(car.x + Math.cos(car.angle) * car.speed * dt, 20, WORLD - 20);
        car.y = clamp(car.y + Math.sin(car.angle) * car.speed * dt, 20, WORLD - 20);
        player.x = car.x;
        player.y = car.y;
        player.angle = car.angle;

        if (traffic.some((t) => distance(t, car) < 32)) {
          car.speed *= -0.25;
          if (!player.invulnerable) player.health = Math.max(0, player.health - 12 * dt);
        }
      } else {
        let dx = 0;
        let dy = 0;
        if (down('KeyA') || down('ArrowLeft')) dx -= 1;
        if (down('KeyD') || down('ArrowRight')) dx += 1;
        if (down('KeyW') || down('ArrowUp')) dy -= 1;
        if (down('KeyS') || down('ArrowDown')) dy += 1;
        if (dx || dy) {
          const length = Math.hypot(dx, dy);
          dx /= length;
          dy /= length;
            player.x = clamp(player.x + dx * player.sprint * dt, 12, WORLD - 12);
            player.y = clamp(player.y + dy * player.sprint * dt, 12, WORLD - 12);
          player.angle = Math.atan2(dy, dx);
        }
      }

      traffic.forEach((t) => {
        t.x += Math.cos(t.angle) * t.speed * dt;
        t.y += Math.sin(t.angle) * t.speed * dt;
        if (t.x < -60) t.x = WORLD + 60;
        if (t.x > WORLD + 60) t.x = -60;
        if (t.y < -60) t.y = WORLD + 60;
        if (t.y > WORLD + 60) t.y = -60;
      });
      pedestrians.forEach((p) => {
        p.x += Math.cos(p.angle) * p.speed * dt;
        p.y += Math.sin(p.angle) * p.speed * dt;
        if (p.x < 260 || p.x > WORLD - 260 || p.y < 260 || p.y > WORLD - 260) p.angle += Math.PI * 0.9;
      });

      if (wanted > 0) {
        police.forEach((p) => {
          p.angle = Math.atan2(player.y - p.y, player.x - p.x);
          p.x += Math.cos(p.angle) * 72 * dt;
          p.y += Math.sin(p.angle) * 72 * dt;
          if (distance(p, player) < 32 && !player.invulnerable) player.health = Math.max(0, player.health - 18 * dt);
        });
        wanted = Math.max(0, wanted - dt * 0.035);
      }

      if (player.inCar && car.speed > 210) wanted = Math.min(5, wanted + dt * 0.05);
      if (mission === 0 && distance(player, { x: missionX, y: missionY }) < 55) {
        mission = 1;
        cash += 750;
        missionX = 1810;
        missionY = 1760;
      } else if (mission === 1 && distance(player, { x: missionX, y: missionY }) < 55) {
        mission = 2;
        cash += 1500;
      }

      if (player.health <= 0) {
        player.health = 100;
        player.inCar = false;
        player.x = 1200;
        player.y = 1200;
        car.x = 1240;
        car.y = 1200;
        cash = Math.max(0, cash - 300);
      }

      draw(ctx, canvas, { player, car, traffic, pedestrians, police, roads, buildings, wanted, cash, mission, missionX, missionY });

      hudTimer -= dt;
      if (hudTimer <= 0) {
        hudTimer = 0.1;
        setHud({ health: Math.ceil(player.health), wanted: Math.ceil(wanted), cash, mode: player.inCar ? 'DRIVING' : 'FOOT', mission });
      }
      animation = requestAnimationFrame(loop);
    };

    animation = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(animation);
      window.removeEventListener('resize', resize);
      window.removeEventListener('liberton-cheat', onCheat);
    };
  }, [started]);

  const setTouch = (name, value) => { touch.current[name] = value; };

  return (
    <main className="gta-app">
      {!started ? (
        <section className="start-screen">
          <div className="start-grain" />
          <div className="start-content">
            <p className="district">LIBERTON DISTRICT</p>
            <h1><span>LIBERTON</span><b>CITY STORIES</b></h1>
            <p className="tagline">Система не любит героев. Только выживших.</p>
            <button className="enter-city" onClick={() => setStarted(true)}>
              ВОЙТИ В ГОРОД <span>→</span>
            </button>
            <div className="start-controls">
              <div><b>WASD</b><span>Движение</span></div>
              <div><b>E</b><span>Войти / выйти</span></div>
              <div><b>SHIFT</b><span>Ускорение</span></div>
            </div>
          </div>
        </section>
      ) : (
        <>
          <canvas ref={canvasRef} className="game-canvas" />
          <div className="game-hud">
            <div className="left-hud">
              <div className="health-label"><span>HEALTH</span><strong>{hud.health}</strong></div>
              <div className="health-track"><i style={{ width: `${Math.min(100, hud.health)}%` }} /></div>
              <div className="mode-label">{hud.mode}</div>
            </div>
            <div className="right-hud">
              <div className="wanted">
                {[1,2,3,4,5].map((star) => <i key={star} className={star <= hud.wanted ? 'active' : ''}>★</i>)}
              </div>
              <div className="cash">${hud.cash.toLocaleString()}</div>
            </div>
          </div>
          <div className="mission-panel">
            <span>АКТИВНОЕ ЗАДАНИЕ</span>
            <b>{hud.mission === 0 ? 'Проехать к встрече' : hud.mission === 1 ? 'Добраться до склада' : 'Контейнер получен'}</b>
          </div>
          {cheatOpen && (
            <form
              className="cheat-console"
              onSubmit={(event) => {
                event.preventDefault();
                window.dispatchEvent(new CustomEvent('liberton-cheat', { detail: cheatText }));
              }}
            >
              <span>CHEAT CODE</span>
              <input
                autoFocus
                value={cheatText}
                onChange={(event) => setCheatText(event.target.value)}
                onKeyDown={(event) => event.stopPropagation()}
                placeholder="Введите код..."
              />
              <button type="submit">ENTER</button>
            </form>
          )}
          {cheatMessage && <div className="cheat-message">{cheatMessage}</div>}
          <div className="mobile-controls">
            <div className="dpad">
              <button onPointerDown={() => setTouch('up', true)} onPointerUp={() => setTouch('up', false)}>▲</button>
              <button onPointerDown={() => setTouch('left', true)} onPointerUp={() => setTouch('left', false)}>◀</button>
              <button onPointerDown={() => setTouch('down', true)} onPointerUp={() => setTouch('down', false)}>▼</button>
              <button onPointerDown={() => setTouch('right', true)} onPointerUp={() => setTouch('right', false)}>▶</button>
            </div>
            <button className="action-button" onPointerDown={() => { keys.current.KeyE = true; }} onPointerUp={() => { keys.current.KeyE = false; }}>E</button>
          </div>
        </>
      )}
    </main>
  );
}

function draw(ctx, canvas, state) {
  const rect = canvas.getBoundingClientRect();
  const w = rect.width;
  const h = rect.height;
  const { player, car, traffic, pedestrians, police, roads, buildings, wanted, mission, missionX, missionY } = state;
  const cameraX = player.x - w / 2;
  const cameraY = player.y - h / 2;

  ctx.fillStyle = '#101512';
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.translate(-cameraX, -cameraY);

  ctx.fillStyle = '#172019';
  ctx.fillRect(0, 0, WORLD, WORLD);

  roads.forEach((road) => {
    ctx.fillStyle = '#242824';
    ctx.fillRect(road.x, road.y, road.w, road.h);
    ctx.strokeStyle = '#343a35';
    ctx.lineWidth = 4;
    ctx.strokeRect(road.x + 8, road.y + 8, road.w - 16, road.h - 16);
  });

  ctx.setLineDash([18, 18]);
  ctx.strokeStyle = '#a6a06c';
  ctx.lineWidth = 2;
  roads.forEach((road) => {
    if (road.w > road.h) {
      ctx.beginPath();
      ctx.moveTo(road.x, road.y + road.h / 2);
      ctx.lineTo(road.x + road.w, road.y + road.h / 2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(road.x + road.w / 2, road.y);
      ctx.lineTo(road.x + road.w / 2, road.y + road.h);
      ctx.stroke();
    }
  });
  ctx.setLineDash([]);

  buildings.forEach((building) => {
    ctx.fillStyle = '#0a0d0b';
    ctx.fillRect(building.x + 8, building.y + 10, building.w, building.h);
    ctx.fillStyle = `rgb(${building.tone}, ${building.tone + 5}, ${building.tone + 2})`;
    ctx.fillRect(building.x, building.y, building.w, building.h);
    ctx.strokeStyle = '#505750';
    ctx.lineWidth = 3;
    ctx.strokeRect(building.x, building.y, building.w, building.h);
    ctx.fillStyle = '#bdc4a3';
    for (let x = building.x + 18; x < building.x + building.w - 10; x += 32) {
      for (let y = building.y + 18; y < building.y + building.h - 10; y += 32) {
        ctx.globalAlpha = 0.18;
        ctx.fillRect(x, y, 13, 9);
        ctx.globalAlpha = 1;
      }
    }
  });

  ctx.fillStyle = '#a8a568';
  ctx.beginPath();
  ctx.arc(missionX, missionY, 24 + Math.sin(performance.now() / 180) * 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8dc92';
  ctx.beginPath();
  ctx.arc(missionX, missionY, 9, 0, Math.PI * 2);
  ctx.fill();

  traffic.forEach((t) => drawCar(ctx, t.x, t.y, t.angle, t.color, false));
  pedestrians.forEach((p) => drawPerson(ctx, p.x, p.y, p.angle, '#b38b72'));
  police.forEach((p) => {
    drawCar(ctx, p.x, p.y, p.angle, '#4d5961', false);
  });
  if (player.inCar) {
    const vehicleColors = {
      sedan: '#7b4a32',
      sports: '#b8b8ad',
      rocket: '#4ca0c7',
      helicopter: '#4f6258',
      bike: '#242724',
      golf: '#d2d4ca',
      plane: '#8a9291',
    };
    drawCar(ctx, car.x, car.y, car.angle, vehicleColors[car.type] || '#7b4a32', true, car.type, car.fire);
  } else {
    drawPerson(ctx, player.x, player.y, player.angle, '#d8c5a1', true);
  }
  ctx.restore();

  const miniSize = 150;
  const miniX = w - miniSize - 24;
  const miniY = h - miniSize - 24;
  ctx.fillStyle = 'rgba(8,10,9,.88)';
  ctx.fillRect(miniX, miniY, miniSize, miniSize);
  ctx.strokeStyle = '#7e867d';
  ctx.strokeRect(miniX, miniY, miniSize, miniSize);
  const scale = miniSize / WORLD;
  ctx.strokeStyle = '#313730';
  ctx.lineWidth = 8;
  roads.forEach((road) => {
    ctx.strokeRect(miniX + road.x * scale, miniY + road.y * scale, road.w * scale, road.h * scale);
  });
  ctx.fillStyle = '#e1d27d';
  ctx.beginPath();
  ctx.arc(miniX + missionX * scale, miniY + missionY * scale, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(miniX + player.x * scale, miniY + player.y * scale, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.5)';
  ctx.font = '9px Arial';
  ctx.fillText('LIBERTON', miniX + 10, miniY + 17);
}

function drawCar(ctx, x, y, angle, color, playerCar, type = 'sedan', fire = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  if (type === 'helicopter') {
    ctx.fillStyle = 'rgba(0,0,0,.45)';
    ctx.fillRect(-28, -13, 56, 26);
    ctx.fillStyle = color;
    ctx.fillRect(-24, -14, 48, 28);
    ctx.fillStyle = '#171a18';
    ctx.fillRect(-8, -12, 16, 24);
    ctx.strokeStyle = '#d5d7cf';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-34, 0);
    ctx.lineTo(34, 0);
    ctx.moveTo(0, -34);
    ctx.lineTo(0, 34);
    ctx.stroke();
  } else if (type === 'bike') {
    ctx.strokeStyle = '#161916';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(-18, 0, 10, 0, Math.PI * 2);
    ctx.arc(18, 0, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.fillRect(-10, -6, 20, 12);
  } else if (type === 'plane') {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(38, 0);
    ctx.lineTo(-28, -12);
    ctx.lineTo(-18, 0);
    ctx.lineTo(-28, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-8, -30, 16, 60);
  } else {
  ctx.fillStyle = 'rgba(0,0,0,.45)';
  ctx.fillRect(-23, -12, 46, 24);
  ctx.fillStyle = color;
  const width = type === 'golf' ? 34 : type === 'sports' || type === 'rocket' ? 46 : 42;
  ctx.fillRect(-width / 2, type === 'golf' ? -10 : -14, width, type === 'golf' ? 20 : 28);
  ctx.fillStyle = '#111514';
  ctx.fillRect(-8, -11, 17, 22);
  ctx.fillStyle = playerCar ? '#fff0ba' : '#d7dfae';
  ctx.fillRect(18, -10, 3, 6);
  ctx.fillRect(18, 4, 3, 6);
  }

  if (fire) {
    ctx.fillStyle = '#ff7a32';
    ctx.beginPath();
    ctx.arc(-30, 0, 8 + Math.sin(performance.now() / 70) * 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPerson(ctx, x, y, angle, color, isPlayer = false) {
  ctx.save();
  ctx.translate(x, y);

  if (isPlayer) {
    ctx.strokeStyle = '#dce7cf';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 5, 29 + Math.sin(performance.now() / 220) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#eff7e4';
    ctx.font = 'bold 10px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('YOU', 0, -42);
  }

  ctx.rotate(angle);

  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.beginPath();
  ctx.ellipse(0, 9, 13, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#738277';
  ctx.fillRect(-10, -7, 20, 20);
  ctx.fillStyle = '#252d28';
  ctx.fillRect(-7, 12, 5, 12);
  ctx.fillRect(3, 12, 5, 12);
  ctx.fillStyle = '#c9d0c1';
  ctx.fillRect(-13, -5, 4, 13);
  ctx.fillRect(9, -5, 4, 13);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, -15, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#cfd6c4';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -31);
  ctx.lineTo(-7, -20);
  ctx.lineTo(7, -20);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

createRoot(document.getElementById('root')).render(<App />);
