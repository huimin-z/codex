(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SnakeGame = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const DIRECTIONS = { up:{x:0,y:-1}, down:{x:0,y:1}, left:{x:-1,y:0}, right:{x:1,y:0} };

  function createState(size, random) {
    const center = Math.floor(size / 2);
    const state = { size, snake:[{x:center,y:center},{x:center-1,y:center},{x:center-2,y:center}], direction:DIRECTIONS.right, queued:DIRECTIONS.right, food:null, score:0, over:false };
    state.food = placeFood(state, random);
    return state;
  }

  function placeFood(state, random) {
    const free = [];
    for (let y=0;y<state.size;y+=1) for (let x=0;x<state.size;x+=1) {
      if (!state.snake.some(part => part.x===x && part.y===y)) free.push({x,y});
    }
    return free.length ? free[Math.floor(random()*free.length)] : null;
  }

  function queueDirection(state, direction) {
    const next = typeof direction === 'string' ? DIRECTIONS[direction] : direction;
    if (next && !(next.x===-state.direction.x && next.y===-state.direction.y)) state.queued=next;
  }

  function step(state, random) {
    if (state.over) return state;
    state.direction=state.queued;
    const head={x:state.snake[0].x+state.direction.x,y:state.snake[0].y+state.direction.y};
    const ate=state.food && head.x===state.food.x && head.y===state.food.y;
    const body=ate ? state.snake : state.snake.slice(0,-1);
    if (head.x<0 || head.y<0 || head.x>=state.size || head.y>=state.size || body.some(part=>part.x===head.x&&part.y===head.y)) { state.over=true; return state; }
    state.snake.unshift(head);
    if (ate) { state.score+=10; state.food=placeFood(state,random); if (!state.food) state.over=true; } else state.snake.pop();
    return state;
  }

  return { DIRECTIONS, createState, placeFood, queueDirection, step };
});

if (typeof document !== 'undefined') {
  const canvas=document.getElementById('game'), ctx=canvas.getContext('2d');
  const scoreEl=document.getElementById('score'), bestEl=document.getElementById('best'), overlay=document.getElementById('overlay');
  const title=document.getElementById('overlay-title'), copy=document.getElementById('overlay-copy'), start=document.getElementById('start');
  const SIZE=20, CELL=canvas.width/SIZE; let state, timer, running=false, paused=false;
  let best=Number(localStorage.getItem('moss-snake-best')||0); bestEl.textContent=best;

  function roundedCell(x,y,r,color) { ctx.fillStyle=color; ctx.beginPath(); ctx.roundRect(x*CELL+3,y*CELL+3,CELL-6,CELL-6,r); ctx.fill(); }
  function draw() {
    ctx.fillStyle='#0d130d'; ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.strokeStyle='#1b251b'; ctx.lineWidth=1;
    for(let i=1;i<SIZE;i+=1){ctx.beginPath();ctx.moveTo(i*CELL,0);ctx.lineTo(i*CELL,canvas.height);ctx.stroke();ctx.beginPath();ctx.moveTo(0,i*CELL);ctx.lineTo(canvas.width,i*CELL);ctx.stroke();}
    if (!state) return;
    if(state.food){const fx=(state.food.x+.5)*CELL,fy=(state.food.y+.5)*CELL;ctx.shadowColor='#ff9f45';ctx.shadowBlur=18;ctx.fillStyle='#ff9f45';ctx.beginPath();ctx.arc(fx,fy,CELL*.28,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#d6e96c';ctx.fillRect(fx+2,fy-CELL*.33,3,7);}
    state.snake.slice().reverse().forEach((part,index)=>roundedCell(part.x,part.y,index===state.snake.length-1?10:7,index===state.snake.length-1?'#d8ff75':'#91c94d'));
    const head=state.snake[0], d=state.direction; ctx.fillStyle='#17200f';
    const eyeX=(head.x+.5+d.x*.17)*CELL, eyeY=(head.y+.5+d.y*.17)*CELL;
    [-1,1].forEach(side=>{ctx.beginPath();ctx.arc(eyeX+(d.y*side*CELL*.14),eyeY-(d.x*side*CELL*.14),2.6,0,Math.PI*2);ctx.fill();});
  }
  function interval(){return Math.max(65,145-Math.floor(state.score/30)*8);}
  function schedule(){clearTimeout(timer);if(running&&!paused)timer=setTimeout(tick,interval());}
  function tick(){SnakeGame.step(state,Math.random);scoreEl.textContent=state.score;draw();if(state.over){running=false;best=Math.max(best,state.score);localStorage.setItem('moss-snake-best',best);bestEl.textContent=best;title.textContent='撞上了！';copy.textContent=`本次得到 ${state.score} 分。苔藓小径还在，换个节奏再试一次。`;start.textContent='再来一局';overlay.hidden=false;}else schedule();}
  function begin(){state=SnakeGame.createState(SIZE,Math.random);running=true;paused=false;scoreEl.textContent='0';overlay.hidden=true;draw();schedule();}
  function togglePause(){if(!running)return;paused=!paused;if(paused){title.textContent='已暂停';copy.textContent='喘口气。按空格或点击按钮继续穿行。';start.textContent='继续游戏';overlay.hidden=false;clearTimeout(timer);}else{overlay.hidden=true;schedule();}}
  function turn(name){if(!running)begin();SnakeGame.queueDirection(state,name);}
  const keys={ArrowUp:'up',w:'up',W:'up',ArrowDown:'down',s:'down',S:'down',ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right'};
  document.addEventListener('keydown',event=>{if(keys[event.key]){event.preventDefault();turn(keys[event.key]);}else if(event.code==='Space'){event.preventDefault();togglePause();}else if(event.key==='r'||event.key==='R')begin();});
  document.querySelectorAll('[data-dir]').forEach(button=>button.addEventListener('pointerdown',()=>turn(button.dataset.dir)));
  start.addEventListener('click',()=>paused?togglePause():begin());
  state=SnakeGame.createState(SIZE,Math.random); draw();
}
