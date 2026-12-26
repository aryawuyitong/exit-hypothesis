# Little Scientist · 小小科学家

A pixel-art puzzle about a robot that tests hypotheses. Choose a secret door rule and watch the robot figure it out, or try to solve the puzzle yourself.

给实验室的门设一条秘密规则，看看机器人小白要做几次实验才能逃出去。试试只选「背对大门」，它会先去找钥匙。

![小白尝试用钥匙开门，随后发现倒着走就能出去](docs/preview.gif)

## Play offline · 离线运行

Download the repository ZIP, extract it, and open **index.html** in a browser. The game UI is in Chinese. No installation, server, or API key is required.

下载并解压仓库，双击 [index.html](index.html) 就能玩。也可以单独下载这个文件，它包含游戏所需的全部代码与素材。

- **观察实验** — 选择一个或多个条件，按「开始实验」。点击「查看推理」可以看到哪些假设已经被排除。实验中途可以改规则，小白会重新收集证据。
- **我来挑战** — 门有两个隐藏条件。每次选两项，根据日志里的命中数量，在四次机会内找出正确组合。
- **操作** — 空格控制开始和暂停，数字键 1–4 切换条件，R 重置。可选择 1×、2× 或 4× 速度。音效默认关闭。

## How the agent learns · 推理机制

The agent uses local hypothesis elimination. It has no access to the secret rule. Its inputs are the configuration it tested and whether the door opened.

| Bit | Condition | 条件 |
| --- | --- | --- |
| 1 | Carry the key | 手持钥匙 |
| 2 | Face away from the door | 背对大门 |
| 4 | Activate the floor switch | 点亮踏板 |
| 8 | Turn off the lights | 关闭照明 |

The door opens if every required bit is present. For each of the 15 nonempty rules, the agent checks whether that rule would have predicted the observed result. It discards inconsistent rules. After two simple probes, if needed, it prefers tests that divide the remaining candidates as evenly as possible. Movement cost breaks ties.

门开了，实验有时还会继续。比如小白手持钥匙、背对门时成功了，它还要分别验证这两个条件是否都必要。实验日志由程序根据动作与结果生成，不调用大语言模型。

## Source map · 源码

| File | What to edit |
| --- | --- |
| [src/brain.js](src/brain.js) | Hypothesis selection and elimination · 推理策略 |
| [src/ui.js](src/ui.js) | Game state, routing, experiments, input and logs · 游戏逻辑 |
| [src/art.js](src/art.js) | Canvas pixel art and animation · 场景和角色 |
| [src/sfx.js](src/sfx.js) | Web Audio sound effects · 音效 |
| [src/game.html](src/game.html) and [src/style.css](src/style.css) | Page template and responsive layout · 界面 |
| [build.mjs](build.mjs) | Bundle the files into the standalone page · 离线打包 |

## Build and test · 开发

Use Node.js 18+ with no additional packages. Edit files in `src/`, run the following commands from the repository root, then reopen `index.html`.

```sh
node build.mjs
node build.mjs --check
node tests/brain-test.js
node tests/simulation-test.js
```

The first test covers 15 rules × 16 initial configurations. The second runs the game loop with a simulated DOM and clock. It checks automatic and manual play, pause and resume, rule changes, wins and losses. Visual layout and sound need a browser to review.
