# 青苔巷 · 贪吃蛇

一个无需安装依赖、可直接在浏览器运行的响应式贪吃蛇小游戏。支持键盘与触屏操作、暂停、逐步加速、分数统计以及本地最佳记录。

## 运行

直接打开 `index.html`，或启动本地静态服务器：

```bash
python3 -m http.server 8000
```

然后访问 `http://localhost:8000/`。

## 操作

- 方向键或 `WASD`：控制方向
- 空格：暂停 / 继续
- `R`：重新开始
- 手机和平板：使用棋盘下方的触屏方向键

## 测试

```bash
node tests/snake-game.test.js
```

游戏规则封装在 `src/snake-game.js` 中，可在浏览器与 Node.js 中复用和测试。
