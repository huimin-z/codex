const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const game = require('../src/snake-game.js');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
assert.match(html, /<canvas id="game"/);
assert.match(html, /data-dir="up"/);

const state = game.createState(10, () => 0);
assert.equal(state.snake.length, 3);
assert(!state.snake.some(part => part.x === state.food.x && part.y === state.food.y));
game.step(state, () => 0);
assert.deepEqual(state.snake[0], { x: 6, y: 5 });

game.queueDirection(state, 'left');
game.step(state, () => 0);
assert.deepEqual(state.snake[0], { x: 7, y: 5 }, 'snake cannot reverse directly');

state.food = { x: 8, y: 5 };
game.step(state, () => 0);
assert.equal(state.score, 10);
assert.equal(state.snake.length, 4);

const wall = game.createState(4, () => 0);
game.step(wall, () => 0);
game.step(wall, () => 0);
assert.equal(wall.over, true, 'hitting the wall ends the game');
console.log('snake game tests passed');
