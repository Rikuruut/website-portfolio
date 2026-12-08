const { Engine, Render, Runner, Bodies, Composite, Events } = Matter;
const engine = Engine.create();
engine.gravity.y = 0.5; // 重力を弱めて落下をゆっくりにする（初期値は 1）
const render = Render.create({
  element: document.querySelector('#stage'), engine,
  options: { width: 600, height: 600,
    wireframes: false, background: '#18243a' }
});
const wall = (x, y, w, h) => Bodies.rectangle(x, y, w, h,
  { isStatic: true, render: { fillStyle: 'red' } });
Composite.add(engine.world, [
  wall(5, 300, 10, 600), wall(595, 300, 10, 600),
  wall(300, 590, 600, 20)
]);
for (let row = 0; row < 6; row++) {
  for (let col = 0; col < 7; col++) {
    Composite.add(engine.world, Bodies.circle(
      60 + col * 70 + (row % 2) * 35,
      120 + row * 60, 8,
      { isStatic: true, render: { fillStyle: 'gold' } }
    ));
  }
}
const points = [10, 20, 50, 20, 10];
const colors = ['#446399', '#496b91', '#9c6c26', '#496b91', '#446399'];
const zones = points.map((value, i) => Bodies.rectangle(
  i * 120 + 60, 560, 120, 70, {
    isStatic: true, isSensor: true,
    label: 'zone-' + i, render: { fillStyle: colors[i] }
  }
));
Composite.add(engine.world, zones);
const BALLS_PER_DROP = 1;
let balls = [];
let dropScore = 0;
let score = 0;
let remaining = 5;
let finished = false;
const target = 100;
const drop = document.querySelector('#drop');
const position = document.querySelector('#position');
const status = document.querySelector('#status');
const message = document.querySelector('#message');
function update() {
  status.textContent = '得点: ' + score + ' / ' + target
    + '　残り: ' + remaining;
  drop.disabled = balls.length > 0 || finished;
}
function finishBall(ball, value, note = '') {
  if (!balls.includes(ball)) return;
  Composite.remove(engine.world, ball);
  balls = balls.filter(b => b !== ball);
  score += value;
  dropScore += value;
  message.textContent = '+' + dropScore + ' 点' + note
    + (balls.length ? '（残りボール ' + balls.length + '）' : '');
  if (balls.length === 0) {
    if (score >= target) {
      finished = true;
      message.textContent += '　クリア！';
    } else if (remaining === 0) {
      finished = true;
      message.textContent += '　ゲームオーバー';
    }
  }
  update();
}
drop.addEventListener('click', () => {
  if (balls.length || finished || remaining <= 0) return;
  remaining--;
  dropScore = 0;
  const center = Number(position.value);
  const now = engine.timing.timestamp;
  for (let i = 0; i < BALLS_PER_DROP; i++) {
    // スライダーの位置を中心に、複数あれば左右に少しずらして配置（壁の内側に収める）
    const offset = (i - (BALLS_PER_DROP - 1) / 2) * 30;
    const x = Math.max(25, Math.min(575, center + offset));
    const ball = Bodies.circle(x, 35 - i * 5, 12, {
      restitution: 0.65, friction: 0.02,
      render: { fillStyle: 'green' }
    });
    ball.startedAt = now;
    balls.push(ball);
  }
  Composite.add(engine.world, balls);
  message.textContent = '落下中…';
  update();
});
Events.on(engine, 'collisionStart', event => {
  if (!balls.length) return;
  for (const pair of event.pairs) {
    const ball = balls.includes(pair.bodyA) ? pair.bodyA
      : balls.includes(pair.bodyB) ? pair.bodyB : null;
    if (!ball) continue;
    const other = ball === pair.bodyA ? pair.bodyB : pair.bodyA;
    if (!zones.includes(other)) continue;
    // 境界で2ゾーンに当たっても、中心座標で1つに決める
    const i = Math.max(0, Math.min(4,
      Math.floor(ball.position.x / 120)));
    finishBall(ball, points[i]);
  }
});
Events.on(engine, 'afterUpdate', () => {
  for (const ball of [...balls]) {
    if (engine.timing.timestamp - ball.startedAt > 12000) {
      finishBall(ball, 0, '（時間切れ）');
    }
  }
});
Events.on(render, 'afterRender', () => {
  const ctx = render.context;
  ctx.save();
  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = 'white';
  ctx.textAlign = 'center';
  points.forEach((value, i) => ctx.fillText(value + '点', i * 120 + 60, 570));
  ctx.restore();
});
document.querySelector('#reset').addEventListener('click', () => {
  if (balls.length) Composite.remove(engine.world, balls);
  balls = [];
  dropScore = 0;
  score = 0;
  remaining = 5;
  finished = false;
  message.textContent = '';
  update();
});
update();
Render.run(render);
Runner.run(Runner.create(), engine);
