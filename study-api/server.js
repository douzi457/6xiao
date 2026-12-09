#!/usr/bin/env node
/**
 * 学习工具 API 服务
 * 提供诗词、成语、拼音查询接口
 */

const express = require('express');
const app = express();
const port = process.env.PORT || 3000;

// 加载数据
let poemsData = [];
let chengyuData = {};
let pinyinData = {};

try {
  poemsData = require('./data/poems.json');
  console.log('诗词数据加载成功:', poemsData.length, '首');
} catch (e) {
  console.log('诗词数据加载失败，使用空数据');
}

try {
  chengyuData = require('./data/chengyu.json');
  console.log('成语数据加载成功:', Object.keys(chengyuData).length, '个');
} catch (e) {
  console.log('成语数据加载失败，使用空数据');
}

try {
  pinyinData = require('./data/pinyin.json');
  console.log('拼音数据加载成功:', Object.keys(pinyinData).length, '个');
} catch (e) {
  console.log('拼音数据加载失败，使用空数据');
}

// API 路由
app.get('/api/poems', (req, res) => {
  res.json(poemsData);
});

app.get('/api/poems/:title', (req, res) => {
  const title = req.params.title;
  const poem = poemsData.find(p => p.title === title || p.title.includes(title));
  res.json(poem || { error: '诗词未找到' });
});

app.get('/api/poems/grace/:grade', (req, res) => {
  const grade = parseInt(req.params.grade);
  const gradePoems = poemsData.filter(p => p.grade === grade);
  res.json(gradePoems);
});

app.get('/api/chengyu/:word', (req, res) => {
  const word = req.params.word;
  const chengyu = chengyuData[word];
  res.json(chengyu || { error: '成语未找到' });
});

app.get('/api/chengyu', (req, res) => {
  const words = Object.keys(chengyuData);
  res.json(words);
});

app.get('/api/pinyin/:chars', (req, res) => {
  const chars = req.params.chars;
  const result = {};
  for (const char of chars) {
    result[char] = pinyinData[char] || char;
  }
  res.json(result);
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    poems: poemsData.length,
    chengyu: Object.keys(chengyuData).length,
    pinyin: Object.keys(pinyinData).length
  });
});

// 启动服务
app.listen(port, () => {
  console.log(`学习工具 API 服务已启动: http://localhost:${port}`);
  console.log(`健康检查: http://localhost:${port}/api/health`);
});
