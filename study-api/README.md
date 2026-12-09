# 学习工具 API 服务

基于开源数据构建的学习工具 API，提供诗词、成语、拼音查询服务。

## 功能

- 📚 古诗词查询（5万+首）
- 📝 成语查询（数万条）
- 🔤 拼音查询（2万+汉字）

## 快速开始

### 1. 安装依赖
```bash
cd study-api
npm install
```

### 2. 获取数据
```bash
# 古诗词数据
git clone https://github.com/chinese-poetry/chinese-poetry.git
cp chinese-poetry/json/all.json data/poems.json

# 成语数据
git clone https://github.com/huanghanlian/chinese-idiom-data.git
cp chinese-idiom-data/idioms.json data/chengyu.json

# 拼音数据
npm install pinyin-data
cp node_modules/pinyin-data/all.json data/pinyin.json
```

### 3. 启动服务
```bash
npm start
```

### 4. 访问 API
- 首页: http://localhost:3000
- 健康检查: http://localhost:3000/api/health
- 诗词列表: http://localhost:3000/api/poems
- 成语列表: http://localhost:3000/api/chengyu
- 拼音查询: http://localhost:3000/api/pinyin/你好

## API 接口

### 诗词查询
```
GET /api/poems
GET /api/poems/:title
GET /api/poems/grace/:grade
```

### 成语查询
```
GET /api/chengyu/:word
GET /api/chengyu
```

### 拼音查询
```
GET /api/pinyin/:chars
```

## 部署

### Docker
```bash
docker build -t study-api .
docker run -p 3000:3000 study-api
```

### PM2
```bash
npm install -g pm2
pm2 start server.js
pm2 save
pm2 startup
```

## 数据源

- 古诗词: [chinese-poetry](https://github.com/chinese-poetry/chinese-poetry)
- 成语: [chinese-idiom-data](https://github.com/huanghanlian/chinese-idiom-data)
- 拼音: [pinyin-data](https://github.com/mtdvw/pinyin-data)

## 许可证

MIT
