/**
 * 英语单词在线选择题练习
 * 特性：
 * 1. 四选一选择题模式
 * 2. 即时反馈（答对绿色/答错红色）
 * 3. 连击系统
 * 4. 可选计时模式
 * 5. 错题本 + 排行榜
 */

const TOOL_FIELDS = ['grade','count','timeLimit','quizMode','category'];
let quizProblems = [];
let quizStartTime = 0;
let quizTimer = null;
let quizSubmitted = false;
let comboCount = 0;
let maxCombo = 0;

// ============================================================
//  英语词汇库（与英语词汇.html 共用）
// ============================================================
const VOCAB = {
  3: {
    label: '三年级',
    words: [
      {cat:'颜色', items:[
        {en:'red', cn:'红色'}, {en:'blue', cn:'蓝色'}, {en:'yellow', cn:'黄色'},
        {en:'green', cn:'绿色'}, {en:'black', cn:'黑色'}, {en:'white', cn:'白色'},
        {en:'orange', cn:'橙色'}, {en:'pink', cn:'粉色'}, {en:'purple', cn:'紫色'},
        {en:'brown', cn:'棕色'},
      ]},
      {cat:'动物', items:[
        {en:'cat', cn:'猫'}, {en:'dog', cn:'狗'}, {en:'pig', cn:'猪'},
        {en:'duck', cn:'鸭子'}, {en:'bear', cn:'熊'}, {en:'bird', cn:'鸟'},
        {en:'panda', cn:'熊猫'}, {en:'monkey', cn:'猴子'}, {en:'rabbit', cn:'兔子'},
        {en:'elephant', cn:'大象'}, {en:'lion', cn:'狮子'}, {en:'tiger', cn:'老虎'},
        {en:'fish', cn:'鱼'}, {en:'horse', cn:'马'}, {en:'cow', cn:'牛'},
      ]},
      {cat:'食物', items:[
        {en:'rice', cn:'米饭'}, {en:'bread', cn:'面包'}, {en:'egg', cn:'鸡蛋'},
        {en:'cake', cn:'蛋糕'}, {en:'apple', cn:'苹果'}, {en:'banana', cn:'香蕉'},
        {en:'orange', cn:'橙子'}, {en:'water', cn:'水'}, {en:'milk', cn:'牛奶'},
        {en:'candy', cn:'糖果'}, {en:'cola', cn:'可乐'}, {en:'meat', cn:'肉'},
      ]},
      {cat:'身体', items:[
        {en:'head', cn:'头'}, {en:'eye', cn:'眼睛'}, {en:'nose', cn:'鼻子'},
        {en:'mouth', cn:'嘴巴'}, {en:'ear', cn:'耳朵'}, {en:'hand', cn:'手'},
        {en:'arm', cn:'手臂'}, {en:'leg', cn:'腿'}, {en:'foot', cn:'脚'},
        {en:'face', cn:'脸'}, {en:'hair', cn:'头发'},
      ]},
      {cat:'学校', items:[
        {en:'book', cn:'书'}, {en:'pen', cn:'钢笔'}, {en:'ruler', cn:'尺子'},
        {en:'bag', cn:'书包'}, {en:'desk', cn:'课桌'}, {en:'chair', cn:'椅子'},
        {en:'pencil', cn:'铅笔'}, {en:'eraser', cn:'橡皮'}, {en:'crayon', cn:'蜡笔'},
        {en:'teacher', cn:'老师'}, {en:'student', cn:'学生'}, {en:'school', cn:'学校'},
      ]},
      {cat:'数字1-20', items:[
        {en:'one', cn:'一'}, {en:'two', cn:'二'}, {en:'three', cn:'三'},
        {en:'four', cn:'四'}, {en:'five', cn:'五'}, {en:'six', cn:'六'},
        {en:'seven', cn:'七'}, {en:'eight', cn:'八'}, {en:'nine', cn:'九'},
        {en:'ten', cn:'十'}, {en:'eleven', cn:'十一'}, {en:'twelve', cn:'十二'},
        {en:'thirteen', cn:'十三'}, {en:'fourteen', cn:'十四'}, {en:'fifteen', cn:'十五'},
        {en:'sixteen', cn:'十六'}, {en:'seventeen', cn:'十七'}, {en:'eighteen', cn:'十八'},
        {en:'nineteen', cn:'十九'}, {en:'twenty', cn:'二十'},
      ]},
      {cat:'家庭', items:[
        {en:'father', cn:'父亲'}, {en:'mother', cn:'母亲'}, {en:'brother', cn:'兄弟'},
        {en:'sister', cn:'姐妹'}, {en:'grandpa', cn:'爷爷'}, {en:'grandma', cn:'奶奶'},
        {en:'family', cn:'家庭'}, {en:'baby', cn:'婴儿'},
      ]},
      {cat:'动作', items:[
        {en:'run', cn:'跑'}, {en:'walk', cn:'走'}, {en:'jump', cn:'跳'},
        {en:'eat', cn:'吃'}, {en:'drink', cn:'喝'}, {en:'sleep', cn:'睡觉'},
        {en:'play', cn:'玩'}, {en:'read', cn:'读'}, {en:'write', cn:'写'},
        {en:'sing', cn:'唱歌'}, {en:'dance', cn:'跳舞'}, {en:'draw', cn:'画画'},
        {en:'look', cn:'看'}, {en:'say', cn:'说'}, {en:'listen', cn:'听'},
      ]},
      {cat:'礼貌用语', items:[
        {en:'hello', cn:'你好'}, {en:'hi', cn:'嗨'}, {en:'goodbye', cn:'再见'},
        {en:'thanks', cn:'谢谢'}, {en:'please', cn:'请'}, {en:'sorry', cn:'对不起'},
        {en:'yes', cn:'是的'}, {en:'no', cn:'不'},
      ]},
      {cat:'形容词', items:[
        {en:'big', cn:'大的'}, {en:'small', cn:'小的'}, {en:'long', cn:'长的'},
        {en:'short', cn:'短的'}, {en:'tall', cn:'高的'}, {en:'new', cn:'新的'},
        {en:'old', cn:'旧的/老的'}, {en:'good', cn:'好的'}, {en:'nice', cn:'好的'},
        {en:'happy', cn:'快乐的'}, {en:'sad', cn:'伤心的'}, {en:'hot', cn:'热的'},
        {en:'cold', cn:'冷的'},
      ]},
    ]
  },
  4: {
    label: '四年级',
    words: [
      {cat:'天气', items:[
        {en:'sunny', cn:'晴朗的'}, {en:'cloudy', cn:'多云的'}, {en:'windy', cn:'有风的'},
        {en:'rainy', cn:'下雨的'}, {en:'snowy', cn:'下雪的'}, {en:'warm', cn:'温暖的'},
        {en:'cold', cn:'冷的'}, {en:'cool', cn:'凉爽的'}, {en:'hot', cn:'热的'},
      ]},
      {cat:'衣服', items:[
        {en:'shirt', cn:'衬衫'}, {en:'dress', cn:'连衣裙'}, {en:'pants', cn:'裤子'},
        {en:'skirt', cn:'裙子'}, {en:'jacket', cn:'夹克'}, {en:'coat', cn:'外套'},
        {en:'shoes', cn:'鞋子'}, {en:'hat', cn:'帽子'}, {en:'socks', cn:'袜子'},
        {en:'gloves', cn:'手套'}, {en:'scarf', cn:'围巾'},
      ]},
      {cat:'动作', items:[
        {en:'run', cn:'跑'}, {en:'walk', cn:'走'}, {en:'jump', cn:'跳'},
        {en:'swim', cn:'游泳'}, {en:'fly', cn:'飞'}, {en:'climb', cn:'爬'},
        {en:'cook', cn:'做饭'}, {en:'clean', cn:'打扫'}, {en:'wash', cn:'洗'},
        {en:'read', cn:'读'}, {en:'write', cn:'写'}, {en:'sing', cn:'唱歌'},
        {en:'dance', cn:'跳舞'}, {en:'draw', cn:'画画'}, {en:'play', cn:'玩'},
        {en:'listen', cn:'听'}, {en:'look', cn:'看'}, {en:'say', cn:'说'},
        {en:'think', cn:'想'}, {en:'tell', cn:'告诉'}, {en:'ask', cn:'问'},
        {en:'answer', cn:'回答'}, {en:'help', cn:'帮助'}, {en:'learn', cn:'学习'},
        {en:'study', cn:'学习'}, {en:'work', cn:'工作'},
      ]},
      {cat:'职业', items:[
        {en:'doctor', cn:'医生'}, {en:'nurse', cn:'护士'}, {en:'teacher', cn:'老师'},
        {en:'driver', cn:'司机'}, {en:'farmer', cn:'农民'}, {en:'cook', cn:'厨师'},
        {en:'police', cn:'警察'}, {en:'worker', cn:'工人'}, {en:'vet', cn:'兽医'},
        {en:'pilot', cn:'飞行员'}, {en:'singer', cn:'歌手'}, {en:'dancer', cn:'舞者'},
      ]},
      {cat:'学校场所', items:[
        {en:'classroom', cn:'教室'}, {en:'library', cn:'图书馆'},
        {en:'playground', cn:'操场'}, {en:'office', cn:'办公室'},
        {en:'canteen', cn:'食堂'}, {en:'toilet', cn:'洗手间'},
        {en:'music room', cn:'音乐教室'}, {en:'art room', cn:'美术教室'},
      ]},
      {cat:'食物', items:[
        {en:'breakfast', cn:'早餐'}, {en:'lunch', cn:'午餐'}, {en:'dinner', cn:'晚餐'},
        {en:'noodles', cn:'面条'}, {en:'sandwich', cn:'三明治'}, {en:'salad', cn:'沙拉'},
        {en:'beef', cn:'牛肉'}, {en:'chicken', cn:'鸡肉'}, {en:'vegetable', cn:'蔬菜'},
        {en:'fruit', cn:'水果'}, {en:'hungry', cn:'饿的'}, {en:'thirsty', cn:'渴的'},
        {en:'delicious', cn:'美味的'}, {en:'fresh', cn:'新鲜的'},
      ]},
      {cat:'季节天气', items:[
        {en:'spring', cn:'春天'}, {en:'summer', cn:'夏天'}, {en:'autumn', cn:'秋天'},
        {en:'winter', cn:'冬天'}, {en:'season', cn:'季节'}, {en:'weather', cn:'天气'},
        {en:'temperature', cn:'温度'}, {en:'rainbow', cn:'彩虹'},
      ]},
      {cat:'形容词', items:[
        {en:'beautiful', cn:'美丽的'}, {en:'pretty', cn:'漂亮的'},
        {en:'happy', cn:'快乐的'}, {en:'sad', cn:'伤心的'},
        {en:'busy', cn:'忙的'}, {en:'free', cn:'空闲的'},
        {en:'kind', cn:'善良的'}, {en:'friendly', cn:'友好的'},
        {en:'healthy', cn:'健康的'}, {en:'strong', cn:'强壮的'},
        {en:'weak', cn:'虚弱的'}, {en:'clean', cn:'干净的'},
        {en:'dirty', cn:'脏的'}, {en:'tall', cn:'高的'}, {en:'short', cn:'矮的'},
        {en:'long', cn:'长的'}, {en:'big', cn:'大的'}, {en:'small', cn:'小的'},
      ]},
    ]
  },
  5: {
    label: '五年级',
    words: [
      {cat:'日常活动', items:[
        {en:'get up', cn:'起床'}, {en:'go to school', cn:'去上学'},
        {en:'do homework', cn:'做作业'}, {en:'go to bed', cn:'上床睡觉'},
        {en:'have breakfast', cn:'吃早餐'}, {en:'have lunch', cn:'吃午餐'},
        {en:'have dinner', cn:'吃晚餐'}, {en:'wash face', cn:'洗脸'},
        {en:'brush teeth', cn:'刷牙'}, {en:'take a shower', cn:'洗澡'},
      ]},
      {cat:'交通方式', items:[
        {en:'bus', cn:'公交车'}, {en:'subway', cn:'地铁'}, {en:'taxi', cn:'出租车'},
        {en:'train', cn:'火车'}, {en:'plane', cn:'飞机'}, {en:'bike', cn:'自行车'},
        {en:'on foot', cn:'步行'}, {en:'car', cn:'汽车'},
        {en:'boat', cn:'船'}, {en:'ship', cn:'轮船'},
      ]},
      {cat:'学科', items:[
        {en:'Chinese', cn:'语文'}, {en:'Math', cn:'数学'}, {en:'English', cn:'英语'},
        {en:'Science', cn:'科学'}, {en:'Music', cn:'音乐'}, {en:'Art', cn:'美术'},
        {en:'PE', cn:'体育'}, {en:'history', cn:'历史'}, {en:'geography', cn:'地理'},
      ]},
      {cat:'情绪状态', items:[
        {en:'happy', cn:'快乐的'}, {en:'sad', cn:'伤心的'}, {en:'angry', cn:'生气的'},
        {en:'tired', cn:'累的'}, {en:'hungry', cn:'饿的'}, {en:'thirsty', cn:'渴的'},
        {en:'excited', cn:'兴奋的'}, {en:'nervous', cn:'紧张的'},
        {en:'afraid', cn:'害怕的'}, {en:'bored', cn:'无聊的'},
        {en:'surprised', cn:'惊讶的'}, {en:'proud', cn:'骄傲的'},
      ]},
      {cat:'形容词', items:[
        {en:'important', cn:'重要的'}, {en:'different', cn:'不同的'},
        {en:'beautiful', cn:'美丽的'}, {en:'interesting', cn:'有趣的'},
        {en:'delicious', cn:'美味的'}, {en:'comfortable', cn:'舒适的'},
        {en:'dangerous', cn:'危险的'}, {en:'healthy', cn:'健康的'},
        {en:'busy', cn:'忙的'}, {en:'free', cn:'空闲的'},
        {en:'easy', cn:'容易的'}, {en:'hard', cn:'困难的'},
        {en:'new', cn:'新的'}, {en:'old', cn:'旧的'},
        {en:'young', cn:'年轻的'}, {en:'fat', cn:'胖的'}, {en:'thin', cn:'瘦的'},
      ]},
      {cat:'时间', items:[
        {en:'morning', cn:'早上'}, {en:'afternoon', cn:'下午'},
        {en:'evening', cn:'傍晚'}, {en:'night', cn:'夜晚'},
        {en:'today', cn:'今天'}, {en:'yesterday', cn:'昨天'},
        {en:'tomorrow', cn:'明天'}, {en:'week', cn:'星期'},
        {en:'month', cn:'月份'}, {en:'year', cn:'年'},
        {en:'hour', cn:'小时'}, {en:'minute', cn:'分钟'},
        {en:"o'clock", cn:'点钟'}, {en:'past', cn:'过'}, {en:'to', cn:'差'},
      ]},
      {cat:'方位', items:[
        {en:'left', cn:'左'}, {en:'right', cn:'右'}, {en:'front', cn:'前'},
        {en:'back', cn:'后'}, {en:'inside', cn:'里面'}, {en:'outside', cn:'外面'},
        {en:'above', cn:'上面'}, {en:'below', cn:'下面'}, {en:'near', cn:'附近'},
        {en:'far', cn:'远'}, {en:'here', cn:'这里'}, {en:'there', cn:'那里'},
      ]},
    ]
  },
  6: {
    label: '六年级',
    words: [
      {cat:'动词过去式', items:[
        {en:'went', cn:'去（go的过去式）'}, {en:'saw', cn:'看见（see的过去式）'},
        {en:'ate', cn:'吃（eat的过去式）'}, {en:'drank', cn:'喝（drink的过去式）'},
        {en:'played', cn:'玩（play的过去式）'}, {en:'watched', cn:'看（watch的过去式）'},
        {en:'cleaned', cn:'打扫（clean的过去式）'}, {en:'studied', cn:'学习（study的过去式）'},
        {en:'worked', cn:'工作（work的过去式）'}, {en:'happened', cn:'发生（happen的过去式）'},
        {en:'came', cn:'来（come的过去式）'}, {en:'gave', cn:'给（give的过去式）'},
        {en:'took', cn:'拿（take的过去式）'}, {en:'made', cn:'做（make的过去式）'},
        {en:'thought', cn:'想（think的过去式）'}, {en:'became', cn:'变成（become的过去式）'},
        {en:'felt', cn:'感觉（feel的过去式）'}, {en:'began', cn:'开始（begin的过去式）'},
        {en:'bought', cn:'买（buy的过去式）'}, {en:'wrote', cn:'写（write的过去式）'},
        {en:'said', cn:'说（say的过去式）'}, {en:'ran', cn:'跑（run的过去式）'},
        {en:'drove', cn:'开（drive的过去式）'}, {en:'flew', cn:'飞（fly的过去式）'},
      ]},
      {cat:'比较级最高级', items:[
        {en:'bigger', cn:'更大（big的比较级）'}, {en:'smallest', cn:'最小（small的最高级）'},
        {en:'taller', cn:'更高（tall的比较级）'}, {en:'shorter', cn:'更矮'},
        {en:'older', cn:'更老的'}, {en:'younger', cn:'更年轻的'},
        {en:'stronger', cn:'更强壮的'}, {en:'heavier', cn:'更重的'},
        {en:'longer', cn:'更长的'}, {en:'thinner', cn:'更瘦的'},
        {en:'faster', cn:'更快的'}, {en:'slower', cn:'更慢的'},
        {en:'better', cn:'更好的（good的比较级）'}, {en:'best', cn:'最好的（good的最高级）'},
        {en:'worst', cn:'最坏的（bad的最高级）'},
      ]},
      {cat:'地点场所', items:[
        {en:'hospital', cn:'医院'}, {en:'museum', cn:'博物馆'},
        {en:'restaurant', cn:'餐厅'}, {en:'supermarket', cn:'超市'},
        {en:'cinema', cn:'电影院'}, {en:'zoo', cn:'动物园'},
        {en:'park', cn:'公园'}, {en:'bookstore', cn:'书店'},
        {en:'post office', cn:'邮局'}, {en:'bank', cn:'银行'},
        {en:'airport', cn:'机场'}, {en:'station', cn:'车站'},
        {en:'hotel', cn:'酒店'}, {en:'library', cn:'图书馆'},
      ]},
      {cat:'抽象词汇', items:[
        {en:'health', cn:'健康'}, {en:'environment', cn:'环境'},
        {en:'education', cn:'教育'}, {en:'culture', cn:'文化'},
        {en:'technology', cn:'科技'}, {en:'problem', cn:'问题'},
        {en:'solution', cn:'解决办法'}, {en:'question', cn:'问题（疑问）'},
        {en:'answer', cn:'答案'}, {en:'friend', cn:'朋友'},
        {en:'habit', cn:'习惯'}, {en:'goal', cn:'目标'},
        {en:'dream', cn:'梦想'}, {en:'life', cn:'生活'},
        {en:'world', cn:'世界'}, {en:'country', cn:'国家'},
        {en:'city', cn:'城市'}, {en:'village', cn:'村庄'},
      ]},
      {cat:'常用短语', items:[
        {en:'look at', cn:'看……'}, {en:'listen to', cn:'听……'},
        {en:'wait for', cn:'等待……'}, {en:'think about', cn:'想……'},
        {en:'talk about', cn:'谈论……'}, {en:'play with', cn:'和……玩'},
        {en:'help with', cn:'帮助做……'}, {en:'get ready for', cn:'为……做准备'},
        {en:'look for', cn:'寻找'}, {en:'give up', cn:'放弃'},
        {en:'take care of', cn:'照顾'}, {en:'find out', cn:'找出'},
      ]},
      {cat:'频率副词', items:[
        {en:'always', cn:'总是'}, {en:'usually', cn:'通常'},
        {en:'often', cn:'经常'}, {en:'sometimes', cn:'有时'},
        {en:'never', cn:'从不'}, {en:'ever', cn:'曾经'},
        {en:'once', cn:'一次'}, {en:'twice', cn:'两次'},
      ]},
      {cat:'连词疑问词', items:[
        {en:'and', cn:'和'}, {en:'but', cn:'但是'}, {en:'or', cn:'或者'},
        {en:'because', cn:'因为'}, {en:'so', cn:'所以'}, {en:'if', cn:'如果'},
        {en:'when', cn:'当……时'}, {en:'where', cn:'哪里'}, {en:'what', cn:'什么'},
        {en:'who', cn:'谁'}, {en:'which', cn:'哪个'}, {en:'how', cn:'如何'},
      ]},
    ]
  }
};

// ============================================================
//  开始答题
// ============================================================
function startQuiz() {
  const grade = parseInt(document.getElementById('grade').value);
  const count = parseInt(document.getElementById('count').value);
  const category = document.getElementById('category').value;
  
  // 获取词汇
  const vocabRaw = VOCAB[grade];
  if (!vocabRaw) { showToast('请先选择年级'); return; }
  
  // 展平词汇
  let words = [];
  vocabRaw.words.forEach(cat => {
    if (cat.items) {
      cat.items.forEach(w => { w.category = cat.cat; words.push(w); });
    }
  });
  
  // 按分类筛选
  if (category !== 'all') {
    words = words.filter(w => w.category === category);
  }
  
  if (words.length < 4) {
    showToast('该分类词汇不足4个，请选择其他分类');
    return;
  }
  
  // 生成题目
  quizProblems = generateQuestions(words, count);
  quizSubmitted = false;
  quizStartTime = Date.now();
  comboCount = 0;
  maxCombo = 0;
  
  // 渲染答题区
  renderQuizGrid();
  
  // 显示工具栏
  document.getElementById('quizToolbar').style.display = 'flex';
  document.getElementById('startBtn').textContent = '🔄 重新开始';
  updateProgress();
  
  // 计时器
  const timeLimit = parseInt(document.getElementById('timeLimit').value);
  const quizMode = document.getElementById('quizMode').value;
  if (quizMode === 'sprint' || timeLimit > 0) {
    const limit = quizMode === 'sprint' ? 60 : timeLimit;
    document.getElementById('timerText').textContent = formatTime(limit);
    document.getElementById('timerFill').style.width = '100%';
    quizTimer = setInterval(() => updateTimer(limit), 1000);
  } else {
    document.getElementById('timerFill').style.width = '100%';
    document.getElementById('timerText').textContent = '不限时';
  }
  
  // 滚动到顶部
  window.scrollTo(0, 0);
}

// ============================================================
//  生成选择题
// ============================================================
function generateQuestions(words, count) {
  const problems = [];
  const shuffled = shuffle([...words]);
  const limited = shuffled.slice(0, Math.min(count, shuffled.length));
  
  limited.forEach(word => {
    // 获取4个选项（1个正确 + 3个错误）
    const distractors = words
      .filter(w => w.en !== word.en)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    
    const options = shuffle([
      { text: word.cn, correct: true },
      ...distractors.map(w => ({ text: w.cn, correct: false }))
    ]);
    
    problems.push({
      word: word.en,
      correct: word.cn,
      options: options
    });
  });
  
  return problems;
}

// ============================================================
//  渲染答题网格
// ============================================================
function renderQuizGrid() {
  const count = quizProblems.length;
  const cols = count <= 10 ? 1 : count <= 25 ? 2 : 2;
  
  let html = `<div class="vocab-quiz-grid" style="--qcols:${cols}">`;
  
  quizProblems.forEach((p, i) => {
    const optionsHtml = p.options.map((opt, j) => `
      <button class="vocab-opt" 
        id="opt-${i}-${j}" 
        onclick="selectAnswer(${i}, ${j}, ${opt.correct})"
        data-idx="${i}" data-opt="${j}">
        ${opt.text}
      </button>
    `).join('');
    
    html += `
      <div class="vocab-q-card" id="qcard-${i}">
        <div class="vocab-q-num">第 ${i + 1} 题</div>
        <div class="vocab-word">${p.word}</div>
        <div class="vocab-options">${optionsHtml}</div>
      </div>
    `;
  });
  
  html += '</div>';
  document.getElementById('quizArea').innerHTML = html;
}

// ============================================================
//  选择答案
// ============================================================
function selectAnswer(qIdx, optIdx, isCorrect) {
  if (quizSubmitted) return;
  
  const card = document.getElementById(`qcard-${qIdx}`);
  if (!card || card.classList.contains('answered')) return;
  card.classList.add('answered');
  
  // 禁用所有选项
  card.querySelectorAll('.vocab-opt').forEach(btn => {
    btn.classList.add('disabled');
    btn.onclick = null;
  });
  
  const selectedBtn = document.getElementById(`opt-${qIdx}-${optIdx}`);
  
  if (isCorrect) {
    selectedBtn.classList.add('correct');
    card.classList.add('correct');
    comboCount++;
    if (comboCount > maxCombo) maxCombo = comboCount;
    if (comboCount >= 3) showComboToast(comboCount);
  } else {
    selectedBtn.classList.add('wrong');
    card.classList.add('wrong');
    comboCount = 0;
    
    // 显示正确答案
    quizProblems[qIdx].options.forEach((opt, j) => {
      if (opt.correct) {
        document.getElementById(`opt-${qIdx}-${j}`).classList.add('correct');
      }
    });
  }
  
  updateProgress();
  
  // 自动跳到下一题
  if (qIdx < quizProblems.length - 1) {
    setTimeout(() => {
      const nextCard = document.getElementById(`qcard-${qIdx + 1}`);
      if (nextCard) {
        nextCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        nextCard.querySelector('.vocab-word').focus();
      }
    }, 400);
  } else {
    // 最后一题，自动交卷
    setTimeout(() => submitQuiz(), 600);
  }
}

// ============================================================
//  进度更新
// ============================================================
function updateProgress() {
  const answered = document.querySelectorAll('.vocab-q-card.answered').length;
  const total = quizProblems.length;
  document.getElementById('quizProgress').textContent = `${answered} / ${total}`;
  
  const pct = (answered / total) * 100;
  document.getElementById('progressFill').style.width = pct + '%';
}

// ============================================================
//  计时器
// ============================================================
function updateTimer(limit) {
  const elapsed = Math.floor((Date.now() - quizStartTime) / 1000);
  const remaining = Math.max(0, limit - elapsed);
  const pct = (remaining / limit) * 100;
  
  const fill = document.getElementById('timerFill');
  fill.style.width = pct + '%';
  fill.className = 'vocab-timer-fill' + (pct < 15 ? ' danger' : pct < 40 ? ' warn' : '');
  
  document.getElementById('timerText').textContent = formatTime(remaining);
  
  if (remaining <= 0 && !quizSubmitted) {
    submitQuiz();
  }
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

// ============================================================
//  交卷
// ============================================================
function submitQuiz() {
  if (quizSubmitted) return;
  quizSubmitted = true;
  if (quizTimer) { clearInterval(quizTimer); quizTimer = null; }
  
  // 收集答案
  let correct = 0, wrong = 0;
  const wrongList = [];
  
  quizProblems.forEach((p, i) => {
    const card = document.getElementById(`qcard-${i}`);
    if (card && card.classList.contains('correct')) {
      correct++;
    } else if (card && card.classList.contains('answered')) {
      wrong++;
      // 找到错误的选项
      const wrongBtn = card.querySelector('.vocab-opt.wrong');
      if (wrongBtn) {
        wrongList.push({
          idx: i + 1,
          word: p.word,
          your: wrongBtn.textContent.trim(),
          right: p.correct
        });
      }
    } else {
      wrong++;
      wrongList.push({
        idx: i + 1,
        word: p.word,
        your: '（未答）',
        right: p.correct
      });
    }
  });
  
  const total = quizProblems.length;
  const score = Math.round(correct / total * 100);
  const elapsed = Math.floor((Date.now() - quizStartTime) / 1000);
  const timeStr = formatTime(elapsed);
  
  // 保存历史 + 排行榜
  saveHistory(score, correct, total, timeStr);
  saveRanking(score, correct, total, maxCombo, timeStr);
  // 保存错题
  saveWrongBook(wrongList);
  
  // 渲染结果
  renderResult(score, correct, wrong, total, timeStr, wrongList, maxCombo);
}

// ============================================================
//  错题本
// ============================================================
function saveWrongBook(wrongList) {
  try {
    let book = JSON.parse(localStorage.getItem('vocabWrongBook') || '[]');
    wrongList.forEach(w => {
      const exists = book.some(b => b.word === w.word && b.right === w.right);
      if (!exists) book.unshift({ ...w, date: new Date().toLocaleDateString() });
    });
    book = book.slice(0, 100);
    localStorage.setItem('vocabWrongBook', JSON.stringify(book));
    displayWrongBook();
  } catch(e) {}
}

function displayWrongBook() {
  try {
    const book = JSON.parse(localStorage.getItem('vocabWrongBook') || '[]');
    const el = document.getElementById('wrongBookDisplay');
    const btn = document.getElementById('wrongBookBtn');
    if (book.length === 0) {
      if (el) el.textContent = '暂无错题';
      if (btn) btn.style.display = 'none';
      return;
    }
    if (el) el.innerHTML = `共 <b>${book.length}</b> 道错题`;
    if (btn) btn.style.display = 'block';
  } catch(e) {}
}

function startWrongBook() {
  try {
    const book = JSON.parse(localStorage.getItem('vocabWrongBook') || '[]');
    if (book.length === 0) { showToast('错题本是空的'); return; }
    
    // 用错题生成题目
    quizProblems = book.map(w => ({
      word: w.word,
      correct: w.right,
      options: [
        { text: w.right, correct: true },
        { text: '（请回忆正确意思）', correct: false }
      ]
    }));
    
    // 为错题补充干扰项
    const allWords = VOCAB[3].words.concat(VOCAB[4].words, VOCAB[5].words, VOCAB[6].words)
      .flatMap(c => c.items);
    
    quizProblems = quizProblems.map(p => {
      const distractors = allWords
        .filter(w => w.en !== p.word)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .map(w => ({ text: w.cn, correct: false }));
      
      return {
        word: p.word,
        correct: p.correct,
        options: shuffle([
          { text: p.correct, correct: true },
          ...distractors
        ])
      };
    });
    
    quizSubmitted = false;
    quizStartTime = Date.now();
    comboCount = 0;
    maxCombo = 0;
    
    renderQuizGrid();
    document.getElementById('quizToolbar').style.display = 'flex';
    document.getElementById('startBtn').textContent = '🔄 重新开始';
    updateProgress();
    
    const timeLimit = parseInt(document.getElementById('timeLimit').value);
    if (timeLimit > 0) {
      document.getElementById('timerText').textContent = formatTime(timeLimit);
      document.getElementById('timerFill').style.width = '100%';
      quizTimer = setInterval(() => updateTimer(timeLimit), 1000);
    }
    
    window.scrollTo(0, 0);
  } catch(e) {
    showToast('加载错题失败');
  }
}

// ============================================================
//  渲染结果
// ============================================================
function renderResult(score, correct, wrong, total, timeStr, wrongList, maxCombo) {
  // 星级评价
  let stars = '';
  if (score === 100) stars = '★★★★★';
  else if (score >= 90) stars = '★★★★☆';
  else if (score >= 75) stars = '★★★☆☆';
  else if (score >= 60) stars = '★★☆☆☆';
  else if (score >= 40) stars = '★☆☆☆☆';
  else stars = '☆';
  
  // 鼓励语
  let encouragement = '';
  if (score === 100) encouragement = '🎉 太棒了！全部答对！';
  else if (score >= 90) encouragement = '👏 非常优秀！继续保持！';
  else if (score >= 70) encouragement = '👍 不错哦！再加把劲！';
  else if (score >= 50) encouragement = '💪 加油！多练习会更好！';
  else encouragement = '📚 别灰心，多练习就会进步！';
  
  // 连击显示
  const comboHtml = maxCombo >= 3
    ? `<div class="vocab-combo-result">🔥 最高连击 <b>${maxCombo}</b> 题</div>`
    : '';
  
  let html = `
    <div class="vocab-result-container">
      <div class="vocab-result-header">
        <div class="vocab-score">${score}<span class="vocab-score-unit">分</span></div>
        <div class="vocab-stars">${stars}</div>
        <div class="vocab-encouragement">${encouragement}</div>
        ${comboHtml}
      </div>
      
      <div class="vocab-stats">
        <div class="vocab-stat-item">
          <div class="vocab-stat-num green">${correct}</div>
          <div class="vocab-stat-label">正确</div>
        </div>
        <div class="vocab-stat-item">
          <div class="vocab-stat-num red">${wrong}</div>
          <div class="vocab-stat-label">错误</div>
        </div>
        <div class="vocab-stat-item">
          <div class="vocab-stat-num blue">${timeStr}</div>
          <div class="vocab-stat-label">用时</div>
        </div>
        <div class="vocab-stat-item">
          <div class="vocab-stat-num">${total}</div>
          <div class="vocab-stat-label">总题数</div>
        </div>
      </div>
      
      <div class="vocab-actions">
        <button class="vocab-btn-primary" onclick="startQuiz()">🔄 再来一局</button>
        ${wrongList.length > 0 ? `<button class="vocab-btn-secondary" onclick="showWrongList()">📋 错题 (${wrongList.length})</button>` : ''}
        ${wrongList.length > 0 ? `<button class="vocab-btn-secondary" onclick="startWrongBook()">🎯 只练错题</button>` : ''}
        <button class="vocab-btn-secondary" onclick="resetQuiz()">⚙️ 重设</button>
      </div>
    </div>
  `;
  
  // 排行榜
  html += renderRanking();
  
  // 错题列表
  if (wrongList.length > 0 && wrongList.length <= 50) {
    html += `
      <div class="vocab-wrong-list">
        <h3>📝 错题解析</h3>
        ${wrongList.map(w => `
          <div class="vocab-wrong-item">
            <span class="vocab-wrong-idx">${w.idx}.</span>
            <span class="vocab-wrong-word">${w.word}</span>
            <span class="vocab-wrong-your">${w.your}</span>
            <span class="vocab-wrong-arrow">→</span>
            <span class="vocab-wrong-right">${w.right}</span>
          </div>
        `).join('')}
      </div>
    `;
  }
  
  document.getElementById('quizArea').innerHTML = html;
  document.getElementById('quizToolbar').style.display = 'none';
  document.getElementById('startBtn').textContent = '⚡ 开始答题';
  
  // 滚动到结果
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ============================================================
//  排行榜
// ============================================================
function saveRanking(score, correct, total, combo, timeStr) {
  try {
    let r = JSON.parse(localStorage.getItem('vocabRanking') || '[]');
    r.push({ score, correct, total, combo, timeStr, date: new Date().toLocaleDateString() });
    r.sort((a, b) => b.score - a.score || b.correct - a.correct || a.timeStr.localeCompare(b.timeStr));
    r = r.slice(0, 5);
    localStorage.setItem('vocabRanking', JSON.stringify(r));
  } catch(e) {}
}

function renderRanking() {
  try {
    const r = JSON.parse(localStorage.getItem('vocabRanking') || '[]');
    if (r.length === 0) return '';
    const medals = ['🥇', '🥈', '🥉', '4', '5'];
    const items = r.map((row, i) => `
      <div class="vocab-rank-item">
        <span class="vocab-rank-medal">${medals[i]}</span>
        <span class="vocab-rank-score">${row.score}分</span>
        <span class="vocab-rank-detail">${row.correct}/${row.total}${row.combo >= 3 ? ' · 🔥' + row.combo : ''} · ${row.timeStr}</span>
        <span class="vocab-rank-date">${row.date}</span>
      </div>
    `).join('');
    return `<div class="vocab-ranking"><div class="vocab-rank-title">🏆 本机最佳纪录</div>${items}</div>`;
  } catch(e) { return ''; }
}

function showWrongList() {
  const wrongList = document.querySelector('.vocab-wrong-list');
  if (wrongList) {
    wrongList.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

// ============================================================
//  历史记录
// ============================================================
function saveHistory(score, correct, total, timeStr) {
  try {
    let h = JSON.parse(localStorage.getItem('vocabHistory') || '[]');
    h.unshift({ score, correct, total, timeStr, date: new Date().toLocaleDateString() });
    h = h.slice(0, 10);
    localStorage.setItem('vocabHistory', JSON.stringify(h));
    displayHistory();
  } catch(e) {}
}

function displayHistory() {
  try {
    const h = JSON.parse(localStorage.getItem('vocabHistory') || '[]');
    if (h.length === 0) {
      const el = document.getElementById('historyDisplay');
      if (el) el.textContent = '暂无记录';
      return;
    }
    const el = document.getElementById('historyDisplay');
    if (el) {
      el.innerHTML = h.map(r => `${r.date} · ${r.score}分 · ${r.correct}/${r.total} · ${r.timeStr}`).join('<br>');
    }
  } catch(e) {}
}

// ============================================================
//  连击提示
// ============================================================
function showComboToast(n) {
  let el = document.getElementById('comboToast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'comboToast';
    el.className = 'vocab-combo-toast';
    document.body.appendChild(el);
  }
  el.textContent = `🔥 连击 ×${n}`;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 700);
}

// ============================================================
//  重置答题
// ============================================================
function resetQuiz() {
  document.getElementById('quizArea').innerHTML = `
    <div class="vocab-empty-state">
      <h2>选择年级和题数，点击「开始答题」</h2>
      <p> English → 选择正确的中文意思 · 四选一</p>
      <p style="margin-top:8px;font-size:12px;color:var(--text-muted)">💡 答对自动跳下一题 · 支持计时模式</p>
    </div>
  `;
  document.getElementById('quizToolbar').style.display = 'none';
  document.getElementById('startBtn').textContent = '⚡ 开始答题';
}

// ============================================================
//  模式切换
// ============================================================
function onModeChange() {
  const mode = document.getElementById('quizMode').value;
  const timeGroup = document.getElementById('timeGroup');
  if (timeGroup) timeGroup.style.display = mode === 'sprint' ? 'none' : '';
  const hint = document.getElementById('modeHint');
  if (hint) hint.textContent = mode === 'sprint' ? '冲刺：60秒答对越多越好，答错继续' : '普通：做完所有题 · 可设定时';
  saveSettingsTool('vocabTool', TOOL_FIELDS);
}

// ============================================================
//  分类变更
// ============================================================
function onCategoryChange() {
  const grade = parseInt(document.getElementById('grade').value);
  const vocabRaw = VOCAB[grade];
  const categorySel = document.getElementById('category');
  
  // 更新分类下拉框
  const currentCat = categorySel ? categorySel.value : 'all';
  if (categorySel) {
    categorySel.innerHTML = '<option value="all" selected>全部词汇</option>';
    vocabRaw.words.forEach(cat => {
      const opt = document.createElement('option');
      opt.value = cat.cat;
      opt.textContent = cat.cat;
      categorySel.appendChild(opt);
    });
    // 恢复之前选择的分类
    if (currentCat && currentCat !== 'all') {
      categorySel.value = currentCat;
    }
  }
  
  const category = (categorySel || {}).value || 'all';
  
  let words = [];
  vocabRaw.words.forEach(cat => {
    if (cat.items) {
      cat.items.forEach(w => { w.category = cat.cat; words.push(w); });
    }
  });
  
  const hint = document.getElementById('categoryHint');
  if (category === 'all') {
    hint.textContent = `共 ${words.length} 个词汇`;
  } else {
    const catWords = words.filter(w => w.category === category);
    hint.textContent = `${category} · ${catWords.length} 词`;
  }
  
  saveSettingsTool('vocabTool', TOOL_FIELDS);
}

// ============================================================
//  初始化
// ============================================================
function init() {
  const saved = loadSettingsTool('vocabTool', TOOL_FIELDS);
  (document.getElementById('grade')||{}).value = saved.grade || '3';
  (document.getElementById('count')||{}).value = saved.count || '20';
  (document.getElementById('timeLimit')||{}).value = saved.timeLimit || '0';
  (document.getElementById('quizMode')||{}).value = saved.quizMode || 'normal';
  (document.getElementById('category')||{}).value = saved.category || 'all';
  
  onCategoryChange();
  displayHistory();
  displayWrongBook();
}

// ============================================================
//  工具函数
// ============================================================
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function showToast(msg, duration = 2000) {
  const el = document.createElement('div');
  el.style.cssText = `
    position:fixed;bottom:24px;left:50%;transform:translateX(-50%);
    background:#1f2329;color:#fff;padding:12px 24px;border-radius:8px;
    font-size:14px;z-index:9999;animation:pwSlideUp 0.2s ease;
    box-shadow:0 4px 12px rgba(0,0,0,0.15);
  `;
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.3s';
    setTimeout(() => el.remove(), 300);
  }, duration);
}

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', init);
