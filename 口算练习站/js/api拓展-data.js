/**
 * 学习工具 API 模块
 * 提供在线数据查询，失败时自动降级到本地数据
 */

// ============================================================
// 1. 英语词汇 API
// ============================================================
const EnglishVocabAPI = {
  // 基础API地址（免费、无需认证）
  BASE_URL: 'https://api.dictionaryapi.dev/api/v2/entries/en/',
  
  /**
   * 查询英语单词
   * @param {string} word - 单词
   * @returns {Promise<Object|null>} - 返回单词信息或null
   */
  async query(word) {
    try {
      const response = await fetch(this.BASE_URL + encodeURIComponent(word));
      if (!response.ok) return null;
      
      const data = await response.json();
      if (!data || data.length === 0) return null;
      
      const entry = data[0];
      return {
        word: entry.word,
        phonetic: entry.phonetic || this._getPhonetic(entry.phonetics),
        audio: this._getAudioUrl(entry.phonetics),
        meanings: this._extractMeanings(entry.meanings),
        origin: entry.etymology || null
      };
    } catch (e) {
      console.warn('英语词汇API查询失败:', e.message);
      return null;
    }
  },
  
  _getPhonetic(phonetics) {
    if (!phonetics) return '';
    const us = phonetics.find(p => p.audio && p.audio.includes('-us.'));
    const uk = phonetics.find(p => p.audio && p.audio.includes('-uk.'));
    return us ? us.text : (uk ? uk.text : (phonetics[0]?.text || ''));
  },
  
  _getAudioUrl(phonetics) {
    if (!phonetics) return '';
    const us = phonetics.find(p => p.audio && p.audio.includes('-us.'));
    return us?.audio || '';
  },
  
  _extractMeanings(meanings) {
    if (!meanings) return [];
    return meanings.map(m => ({
      partOfSpeech: m.partOfSpeech,
      definitions: m.definitions?.slice(0, 3).map(d => ({
        definition: d.definition,
        example: d.example || null
      }))
    })).filter(m => m.definitions.length > 0);
  }
};

// ============================================================
// 2. 拼音 API（使用本地库，避免网络依赖）
// ============================================================
const PinyinAPI = {
  // 常用汉字拼音映射表（简化版）
  _pinyinMap: null,
  
  async init() {
    // 尝试加载完整拼音库
    try {
      const response = await fetch('https://cdn.jsdelivr.net/npm/pinyin@latest/pinyin.js');
      if (response.ok) {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/pinyin@latest/pinyin.js';
        document.head.appendChild(script);
      }
    } catch (e) {
      console.warn('拼音库加载失败，使用简化版');
    }
  },
  
  /**
   * 查询汉字拼音
   * @param {string} char - 单个汉字
   * @returns {string} - 拼音
   */
  query(char) {
    // 简化版拼音映射（常用字）
    const simpleMap = {
      '一':'yī','二':'èr','三':'sān','四':'sì','五':'wǔ','六':'liù','七':'qī','八':'bā','九':'jiǔ','十':'shí',
      '春':'chūn','夏':'xià','秋':'qiū','冬':'dōng',
      '床':'chuáng','前':'qián','光':'guāng','明月':'míng yuè',
      '疑':'yí','是':'shì','地':'dì','霜':'shuāng',
      '举':'jǔ','头':'tóu','望':'wàng','低':'dī','思':'sī','故':'gù','乡':'xiāng'
    };
    
    return simpleMap[char] || char;
  },
  
  /**
   * 查询句子拼音
   * @param {string} text - 文本
   * @returns {string} - 拼音
   */
  querySentence(text) {
    return text.split('').map(c => this.query(c)).join(' ');
  }
};

// ============================================================
// 3. 成语查询 API
// ============================================================
const ChengyuAPI = {
  BASE_URL: 'https://api.chengyuapi.com/api/chengyu',
  
  /**
   * 查询成语
   * @param {string} chengyu - 成语
   * @returns {Promise<Object|null>}
   */
  async query(chengyu) {
    try {
      const response = await fetch(`${this.BASE_URL}?name=${encodeURIComponent(chengyu)}`);
      if (!response.ok) return null;
      
      const data = await response.json();
      if (!data || data.code !== 200) return null;
      
      const item = data.data;
      return {
        chengyu: item.chengyu,
        pinyin: item.pinyin,
        meaning: item.meaning,
        source: item.source || '',
        example: item.example || ''
      };
    } catch (e) {
      console.warn('成语API查询失败，使用本地数据');
      return null;
    }
  }
};

// ============================================================
// 4. 诗词查询 API
// ============================================================
const PoetryAPI = {
  BASE_URL: 'https://api.shicimingju.com/api',
  
  /**
   * 查询诗词
   * @param {string} title - 标题
   * @param {string} author - 作者
   * @returns {Promise<Object|null>}
   */
  async query(title, author) {
    try {
      const response = await fetch(`${this.BASE_URL}/poem?title=${encodeURIComponent(title)}&author=${encodeURIComponent(author)}`);
      if (!response.ok) return null;
      
      const data = await response.json();
      if (!data || data.code !== 200) return null;
      
      return data.data;
    } catch (e) {
      console.warn('诗词API查询失败，使用本地数据');
      return null;
    }
  },
  
  /**
   * 获取诗词列表
   * @param {number} page - 页码
   * @param {number} size - 每页数量
   * @returns {Promise<Array|null>}
   */
  async list(page = 1, size = 20) {
    try {
      const response = await fetch(`${this.BASE_URL}/poems?page=${page}&size=${size}`);
      if (!response.ok) return null;
      
      const data = await response.json();
      if (!data || data.code !== 200) return null;
      
      return data.data;
    } catch (e) {
      console.warn('诗词列表API查询失败');
      return null;
    }
  }
};

// ============================================================
// 5. 综合查询工具
// ============================================================
const StudyAPI = {
  /**
   * 智能查询（自动降级）
   * @param {string} type - 类型: 'vocab' | 'pinyin' | 'chengyu' | 'poetry'
   * @param {string} query - 查询内容
   * @param {Object} options - 额外参数
   */
  async query(type, query, options = {}) {
    switch(type) {
      case 'vocab':
        return await EnglishVocabAPI.query(query);
      case 'pinyin':
        return PinyinAPI.query(query);
      case 'chengyu':
        // 先尝试API，失败返回null让调用方使用本地数据
        return await ChengyuAPI.query(query) || { chengyu: query };
      case 'poetry':
        // 先尝试API，失败返回null让调用方使用本地数据
        return await PoetryAPI.query(options.title, options.author) || { title: query };
      default:
        return null;
    }
  },
  
  /**
   * 批量查询
   */
  async batchQuery(type, queries, options = {}) {
    const results = [];
    for (const q of queries) {
      const result = await this.query(type, q, options);
      results.push({ query: q, result });
    }
    return results;
  }
};

// 导出
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { EnglishVocabAPI, PinyinAPI, ChengyuAPI, PoetryAPI, StudyAPI };
}
