# 词岸

给编程和 AI 英语单词用的记忆应用。打开就是今天要复习的，不用先选牌组。调度用 [FSRS](https://github.com/open-spaced-repetition/ts-fsrs)（`ts-fsrs`），评分只有三个：不记得、有点熟、记住了。数据在这台设备上，没有账号。

## 本地运行

需要 Node.js 20 或更新版本。

```bash
npm install
npm run dev
```

浏览器打开终端里打印的本地地址，后面加上 `/cian/`（默认 `http://127.0.0.1:47321/cian/`）。桌面上内容会收成接近手机的一列。

手机上的正式地址是 [https://raycao1122-droid.github.io/cian/](https://raycao1122-droid.github.io/cian/)。推送到 GitHub 的 `main` 之后，Actions 会构建并发布到 GitHub Pages。应用挂在 `/cian/` 下，刷新词库或导入地址也会回到同一套页面。

检查调度、每日 10 个新词、分类开关和导入：

```bash
npm test
```

做一份可安装、可离线的构建：

```bash
npm run build
npm run preview
```

## 装到安卓主屏幕

用 Chrome 打开上面的地址（正式安装建议用 `npm run build` 之后的预览，或部署后的 https 地址）。菜单里选「安装应用」或「添加到主屏幕」。第一次需要联网把界面缓存下来，之后没有网也能打开和复习。进度写在本机浏览器里，清掉站点数据之前请先导出备份。无痕窗口关掉之后，进度可能不在。

## 怎么背

- 今日页看「待复习」和「新词」。新词每天先只进 10 个。
- 正面是英文。点一下看释义和例句，再打分。
- 不记得对应 FSRS 的 Again，有点熟对应 Hard，记住了对应 Good。没有第四个「很容易」，界面上也不调节间隔。
- 词库里三个分类默认都开着。关掉的分类不再进入以后的新词；已经在背、并且到期的卡片仍会出现。

## 导入和备份

词库 → 导入词库。

CSV 四列：`单词,释义,例句,分类`。选中文件就开始，没有下一步。表头也可以用 `word,meaning,example,category`。仓库里有一份样例：`public/sample.csv`。

也可以选 Anki 的 `.apkg`。能读出的笔记会把第一格当单词、第二格当释义、第三格当例句，牌组名当分类。读不到的模板、图片和声音会跳过。较旧的牌组数据库最稳；读不了的压缩格式会提示改用 CSV。

「导出进度备份」会下载一个 JSON 文件，里面有复习进度、分类开关和你导入的词。换浏览器时，用「从 CSV 导入」选这个 JSON，即可恢复。恢复会覆盖这台设备上当前的进度。

## 词从哪来

预装释义和例句是原创中文。选词范围参考了 Tech Terms（CC BY-SA 4.0）和 Google Machine Learning Glossary（CC BY 4.0）。详见 [DATA-LICENSES.md](DATA-LICENSES.md)。
