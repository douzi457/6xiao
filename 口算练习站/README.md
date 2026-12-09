---
AIGC:
    Label: "1"
    ContentProducer: 001191440300708461136T1XGW3
    ProduceID: c7a5b2050bab20894456ae754d20b08c_95d6996ccc6811f1b659525400cd780f
    ReservedCode1: OemoA0C08W/Wk2+suok36tuUQiD7GPBbeaZOlTVZm2OBjTbSXJGVHJdhr8RiGX9Qnb+cEgRYtQuTvQ7jyTTmnHxmCtTtbCZcVXQaLubLaQUrN2Eu0/SNI+qcVDXWnkefPRMCpjvGN4GKmNCzuCxLJfqoTQBHPouYeDgjpErwbJVKRYeKs61HKI37b5A=
    ContentPropagator: 001191440300708461136T1XGW3
    PropagateID: c7a5b2050bab20894456ae754d20b08c_95d6996ccc6811f1b659525400cd780f
    ReservedCode2: OemoA0C08W/Wk2+suok36tuUQiD7GPBbeaZOlTVZm2OBjTbSXJGVHJdhr8RiGX9Qnb+cEgRYtQuTvQ7jyTTmnHxmCtTtbCZcVXQaLubLaQUrN2Eu0/SNI+qcVDXWnkefPRMCpjvGN4GKmNCzuCxLJfqoTQBHPouYeDgjpErwbJVKRYeKs61HKI37b5A=
---

# 口算练习站（小知便民工具）

面向中国小学生的**纯静态在线练习站**：无需后端与构建，双击 `index.html` 即可使用，提供 13 个数学/语文/英语练习工具。

## 核心功能

- **一站式练习入口**：`index.html` 为站点首页（"小知便民工具"），卡片式陈列全部练习工具，覆盖 1–6 年级知识点，页面标注"完全免费 · 无广告"。
- **工具清单（页面）**：口算生成器、在线答题、乘法口诀、乘法口诀练习、单位换算、数图形练习、看图写数、比大小练习、古诗词练习、英语单词练习 / 英语词汇、数学公式、`api拓展.html` 等，另有 `privacy.html`、`terms.html` 隐私与服务条款页。
- **板块化脚本**：每类练习对应独立 JS 模块（如 `count-quiz.js` 数数、`shape-quiz.js` 数图形、`poem-quiz.js` + `poems-data.js` 古诗词、`english-quiz.js` 英语、`stroke-quiz.js` + `stroke-data.js` 笔顺、`quiz-v2.js` / `quiz-v3.js` 答题框架）。
- **数据与题库**：`chinese-data.js`、`english-data.js`? 以 `*-data.js` 形式提供题库，`premium*.js` 为进阶/增强模块。
- **站点工具函数**：`common.js`、`api-module.js` / `api拓展-data.js` 提供公共交互与数据接口层。
- **配套物料**：`xiaochengxu.jpg`、`xiaochengxu2.jpg`（小程序二维码）、`zanshang.png`（赞赏码），页面提供"微信小程序"按钮与收藏功能。

## 目录结构要点

```
C:\Users\douzi457\WorkBuddy\2026-07-31-08-51-12\口算练习站\
├─ index.html                 # 站点首页（工具导航）
├─ 口算生成器.html  在线答题.html  乘法口诀.html  乘法口诀练习.html
├─ 单位换算.html  古诗词练习.html  数图形练习.html  看图写数.html
├─ 比大小练习.html  英语单词练习.html  英语词汇.html  数学公式.html
├─ api拓展.html  layout_test.html  privacy.html  terms.html
├─ css/                       # design-system.css、home-design.css 等 10 个样式文件
├─ js/                        # 17 个脚本：quiz-v2/v3、各科练习、题库数据、api-module
├─ build_new.py               # 页面批量生成脚本
├─ fix_all_pages.py / fix_sidebar_indentation.py / fix_support.py   # 批量修正脚本
└─ xiaochengxu*.jpg / zanshang.png   # 小程序码与赞赏码素材
```

## 技术栈

- 纯前端静态站：原生 HTML + CSS + JavaScript（无框架、无构建步骤、无依赖）。
- 资源体积：52 个文件 / 约 1.6 MB。

## 如何启动 / 停止

- **最简单**：双击 `index.html`，浏览器直接打开（站内页面用相对路径互联，本地可正常跳转）。
- **本地静态服务器（推荐，避免个别浏览器限制）**：
  ```bash
  cd /d "C:\Users\douzi457\WorkBuddy\2026-07-31-08-51-12\口算练习站"
  python -m http.server 8000
  ```
  访问 http://127.0.0.1:8000
- **停止**：关闭浏览器页面 / `Ctrl + C` 结束本地服务器。
- **页面批量维护**：`build_new.py` 用于生成页面，`fix_*.py` 用于批量修正；运行前建议先备份静态文件。

## 端口与访问方式

| 用途 | 端口 | 地址 |
| --- | --- | --- |
| 本地预览（可选） | 8000（自定） | http://127.0.0.1:8000 |
| 直接打开 | — | 双击 `index.html` |

## 依赖与注意事项

- **无任何依赖**，不需要 Node/Python 环境（仅当使用本地服务器或维护脚本时才需要 Python）。
- 若部署到公网，请将各页面中的绝对路径/域名统一为线上地址；`privacy.html`、`terms.html` 是上架审核所需的合规页。
- 页面内的 "微信小程序" 入口与二维码素材依赖对应小程序侧配置，单独部署网页时该入口不可用属正常。
- `layout_test.html`、`api拓展.html` 属调试/测试页，正式发布时可剔除。
- 项目目录通过 Junction 保留原盘符路径，实际落盘位置可能不同。
*（内容由AI生成，仅供参考）*
