/**
 * ============================================================
 * 瀑布流图片卡片墙 — 核心脚本（完整注释版）
 * ============================================================
 *
 * 【功能】无限滚动加载瀑布流图片卡片，鼠标悬停显示标题详情
 * 【图片源】Lorem Picsum 真实摄影图片 API
 * 【核心技术栈】
 *   · IIFE 闭包封装 — 隔离作用域，防止全局污染
 *   · CSS column-count 多列布局 — 实现瀑布流排列
 *   · IntersectionObserver — 监听滚动触底，触发加载
 *   · aspect-ratio + picsum 裁剪 — 根据预设宽高比塑造不规则卡片
 * ============================================================
 */

// ================================================================
// 1️⃣  IIFE（立即执行函数表达式）
//
//     这是整个脚本的核心外壳。所有变量 (var) 和函数 (function)
//     都定义在这个匿名函数内部，外部完全不可见。
//     这样做的好处是：
//       - 变量不会泄露到全局 window 对象
//       - 不会和页面上的其他脚本产生命名冲突
//       - 函数执行完毕后的清理工作由 GC 自动处理
//
//     语法解析：(function(){  ...实际代码...  })()
//               └── 函数定义 ──┘└── 立即调用 ──┘
// ================================================================
(function(){
'use strict';
// ↑ "use strict" 启用 ECMAScript 5 严格模式：
//   - 未声明的变量赋值会报错（防止意外全局变量）
//   - 静默失败改为显式异常（如给只读属性赋值）
//   - 禁止使用 with 语句等危险特性

// ================================================================
// 2️⃣  数据源定义 — 素材池
//
//     以下 4 个数组构成了所有卡片内容的"原料库"
//     每次生成卡片时，从中随机抽取一项，保证内容的多样性
// ================================================================

/**
 * ---【图片宽高比预设】---
 *
 * 这是瀑布流「不规则排列」的秘诀。
 * 每个对象 {w, h} 指定向 picsum.photos 请求的图片像素尺寸。
 *
 * 原理：
 *   - 卡片 CSS 使用 aspect-ratio: var(--card-ratio) 锁定宽高比
 *   - ratio = h / w，例如 {w:600, h:800} → ratio=1.333
 *   - ratio > 1 → 竖长卡片（在瀑布流中占更多垂直空间）
 *   - ratio < 1 → 横短卡片（在瀑布流中占更少垂直空间）
 *   - ratio = 1 → 正方形卡片
 *
 * 20 种比例混合 → 瀑布流天然"高低错落"
 */
var aspectRatios = [
  {w:800,h:600},   // ratio ≈ 0.75  4:3   标准横图
  {w:600,h:800},   // ratio ≈ 1.33  3:4   标准竖图（手机壁纸比例）
  {w:900,h:600},   // ratio ≈ 0.67  3:2   宽横图（经典摄影比例）
  {w:600,h:900},   // ratio = 1.50  2:3   高竖图
  {w:800,h:800},   // ratio = 1.00  1:1   正方形（Instagram 风格）
  {w:1000,h:667},  // ratio ≈ 0.67  ~3:2  超宽横图（电影画幅）
  {w:667,h:1000},  // ratio ≈ 1.50  ~2:3  超高竖图
  {w:800,h:500},   // ratio = 0.625 8:5   宽横图
  {w:500,h:750},   // ratio = 1.50  2:3   竖图
  {w:700,h:700},   // ratio = 1.00  1:1   正方形
  {w:900,h:700},   // ratio ≈ 0.78  ~1.3:1 横图
  {w:600,h:950},   // ratio ≈ 1.58  高竖图
  {w:850,h:550},   // ratio ≈ 0.65  宽横图
  {w:650,h:850},   // ratio ≈ 1.31  竖图
  {w:750,h:600},   // ratio = 0.80  5:4   微横图
  {w:550,h:800},   // ratio ≈ 1.45  竖图
  {w:1000,h:800},  // ratio = 0.80  5:4   横图
  {w:600,h:700},   // ratio ≈ 1.17  近似方形偏竖
  {w:950,h:650},   // ratio ≈ 0.68  横图
  {w:500,h:900}    // ratio = 1.80  超竖图（纵向全景构图）
];

/** ---【卡片标题】--- 33 条，每张卡片随机抽取一条 */
var titles = [
  '晨曦微光中的山谷','城市霓虹之夜','海岸线的低语',
  '静谧森林小径','复古街头咖啡馆','雪山之巅的日出',
  '日本京都的秋叶','威尼斯水巷泛舟','冰岛极光幻境',
  '沙漠中的绿洲','巴厘岛的梯田','巴黎铁塔落日',
  '挪威峡湾晨雾','樱花树下的猫','夜幕下的灯塔',
  '热带雨林的瀑布','托斯卡纳的葡萄园','呼伦贝尔草原',
  '马尔代夫的蓝洞','纽约中央公园','大堡礁珊瑚群',
  '阿尔卑斯山小屋','敦煌鸣沙山','圣托里尼白房子',
  '新西兰霍比屯','亚马逊河日出','普罗旺斯薰衣草田',
  '富士山与红叶','吴哥窟剪影','悉尼歌剧院夜景',
  '蓝花楹盛开的街道','土耳其棉花堡','挪威罗弗敦群岛'
];

/** ---【卡片简介】--- 16 条，悬停时在标题下方展示 */
var descs = [
  '清晨第一缕阳光穿透薄雾，照亮了整个山谷，宁静而美好。',
  '城市在夜晚展现出截然不同的魅力，霓虹灯点亮了每一条街道。',
  '海浪轻拍着礁石，像是在诉说着古老的传说，令人心旷神怡。',
  '阳光透过茂密的树叶，在地面洒下斑驳的光影。',
  '老城区的这家咖啡馆已经开了三十年，每一块砖都承载着故事。',
  '站在海拔四千米的山巅，迎接那一刻的辉煌。',
  '秋日的京都，红叶似火，古寺掩映其中，一步一景皆是画卷。',
  '坐着贡多拉穿行在古老的河道中，恍若隔世。',
  '绿色与紫色的光带在夜空中舞动，大自然的奇观令人叹为观止。',
  '在无垠的荒漠中，突然出现的一片绿色湖泊，那是生命的奇迹。',
  '层层叠叠的梯田宛如大地的指纹，记录着世代农耕人的智慧。',
  '夕阳将铁塔染成金色，站在蒙马特高地远眺，浪漫至极。',
  '晨雾缭绕在峡湾之上，如同仙境一般，让人流连忘返。',
  '樱花飘落的季节，一只慵懒的猫咪躺在树下，画面治愈人心。',
  '孤独的灯塔在夜幕中闪烁着光芒，为归航的船只指引方向。',
  '奔腾而下的瀑布在热带丛林中轰鸣，水雾在阳光中形成彩虹。'
];

/** ---【标签】--- 20 种题材分类 */
var tags = [
  '自然风光','城市','海洋','森林','街拍',
  '雪山','秋色','水城','极光','沙漠',
  '田园','建筑','日出','动物','夜景',
  '瀑布','草原','海滩','岛屿','古建'
];


// ================================================================
// 3️⃣  全局状态变量 — 控制整个应用的生命周期
// ================================================================

// --- 图片去重 ---
// 使用 Set 数据结构记录已使用的图片 ID
// Set 的特性：每个值唯一，add() 同一个值多次也只保留一次
// 这保证了每张图片只出现一次，不会重复显示
var usedPicIds = new Set();

// --- 分页状态 ---
var page       = 0;   // 当前已加载的"页数"（每页 PAGE_SIZE 张卡片）
var isLoading  = false;  // 【加载锁】true 时阻止新的加载请求，防止并发
var allLoaded  = false;  // 【全部加载标志】到达 MAX_ITEMS 后置 true

// --- 分页常量 ---
var PAGE_SIZE  = 12;   // 每次触底加载 12 张新卡片
var MAX_ITEMS  = 120;  // 总计最多 120 张（避免无限加载耗尽内存）

// ================================================================
// 4️⃣  DOM 元素引用 — 集中缓存，避免重复查询
//
//     document.getElementById() 会遍历 DOM 树，开销可观。
//     在初始化阶段一次获取并缓存引用，后续直接使用，提高性能。
// ================================================================
var masonry      = document.getElementById('masonry');      // 瀑布流容器 <div>
var loaderArea   = document.getElementById('loaderArea');   // 底部加载指示器 <div>
var backToTopBtn = document.getElementById('backToTop');    // 回到顶部 <button>
var toastEl      = document.getElementById('toast');        // 轻提示弹窗 <div>

// ================================================================
// 5️⃣  工具函数 — 基础复用逻辑
// ================================================================

/**
 * 生成 [min, max] 范围内的随机整数（含两端）
 * @param {number} min - 最小值
 * @param {number} max - 最大值
 * @returns {number} 随机整数
 *
 * 实现：Math.random() 返回 [0, 1)，乘以 (max-min+1) 得到 [0, range)
 *       Math.floor() 向下取整得到 [0, range-1]，加上 min 即 [min, max]
 */
function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * 从数组中随机抽取一个元素
 * @param {Array} arr - 源数组
 * @returns {*} 随机元素
 *
 * 实现：rand(0, arr.length-1) 生成随机索引，然后返回对应元素
 */
function pickRandom(arr) {
  return arr[rand(0, arr.length - 1)];
}

/**
 * HTML 转义 — 防止 XSS 注入
 * 当把用户可控的文本插入 innerHTML 时，必须先转义特殊字符
 *
 * 原理：利用浏览器的 HTML 解析器
 *   1. 创建一个临时 <div> 元素
 *   2. 将原始文本赋值给其 textContent（浏览器自动转义 < > & " '）
 *   3. 读取 innerHTML 获得转义后的安全字符串
 *
 * 例如：escapeHtml('<img onerror=alert(1)>') → "&lt;img onerror=alert(1)&gt;"
 */
function escapeHtml(str) {
  var d = document.createElement('div');
  d.textContent = str;   // textContent 不会解析 HTML，直接当纯文本
  return d.innerHTML;    // innerHTML 会把特殊字符转为实体
}


// ================================================================
// 6️⃣  图片数据生成 — 核心管线
// ================================================================

/**
 * 获取一个唯一的图片 ID（从 picsum.photos 的 1-900 范围中选）
 *
 * 策略：
 *   1. 在 1~900 间随机选一个 ID
 *   2. 检查 usedPicIds Set 中是否已用
 *   3. 如果已用，重新随机（最多重试 100 次防止死循环）
 *   4. 将选中的 ID 加入 usedPicIds，标记为"已使用"
 *
 * 为什么需要去重：
 *   picsum.photos/id/{id}/{w}/{h} 同一 ID → 同一张图片的不同裁剪
 *   去重确保每次出现的都是不同内容的图片，用户体验更好
 */
function getUniquePicId() {
  var id, attempts = 0;
  do {
    id = rand(1, 900);     // picsum 约有 900+ 张可用图片
    attempts++;
  } while (usedPicIds.has(id) && attempts < 100);
  // ↑ 如果 ID 已被使用且重试次数 < 100，继续循环
  usedPicIds.add(id);       // 标记为已使用
  return id;
}

/**
 * 生成单张卡片的数据对象
 *
 * @returns {Object} 包含图片 URL、尺寸、标题、描述、标签、宽高比的完整数据
 *
 * 拼装逻辑：
 *   1. 随机选一个宽高比 → 决定卡片形状 (横/竖/方)
 *   2. 获取唯一图片 ID → 决定图片内容
 *   3. 随机选标题、描述、标签 → 决定文字内容
 *
 * picsum URL 格式：https://picsum.photos/id/{id}/{width}/{height}
 *   - id: 图片编号（固定内容）
 *   - width/height: 请求尺寸（服务端裁剪到该尺寸）
 */
function generateCardData() {
  var r  = pickRandom(aspectRatios);  // 随机宽高比
  var id = getUniquePicId();           // 获取未使用的图片编号
  return {
    imgUrl   : 'https://picsum.photos/id/' + id + '/' + r.w + '/' + r.h,
    imgWidth : r.w,      // 图片原始宽度（用于显示分辨率信息）
    imgHeight: r.h,      // 图片原始高度
    ratio    : (r.h / r.w).toFixed(4),  // 高宽比，精确到 4 位小数
    title    : pickRandom(titles),       // 随机标题
    desc     : pickRandom(descs),        // 随机描述
    tag      : pickRandom(tags)          // 随机标签
  };
}

/**
 * 批量生成 n 张卡片的数据
 * @param {number} n - 要生成的卡片数量
 * @returns {Array} 卡片数据对象数组
 *
 * 用途：每次加载页面时一次性生成 12 条数据，确保卡片内容的原子性
 */
function generateBatch(n) {
  var batch = [];
  for (var i = 0; i < n; i++) {
    batch.push(generateCardData());
  }
  return batch;
}

// ================================================================
// 7️⃣  DOM 创建 — 将数据对象转换为可渲染的卡片元素
// ================================================================

/**
 * 根据卡片数据创建一个完整的卡片 DOM 元素
 *
 * @param {Object} data - generateCardData() 返回的数据对象
 * @returns {HTMLElement} 组装好的 .card 元素
 *
 * DOM 结构（从外到内）：
 *   <div.card style="--card-ratio: 1.3333">
 *     <img.card-img src="...">     ← 图片（懒加载）
 *     <div.card-skeleton></div>    ← 骨架屏占位（加载完成后自动移除）
 *     <div.card-overlay>           ← 悬停浮层（默认透明，hover 显示）
 *       <h3.card-title>标题</h3>
 *       <p.card-desc>描述</p>
 *       <div.card-meta>
 *         <span.card-tag>标签</span>
 *         <span>800×600</span>
 *       </div>
 *     </div>
 *   </div>
 *
 * 关键设计决策：
 *   - --card-ratio CSS 自定义属性：传递给 CSS 的 aspect-ratio，
 *     让卡片在图片加载前就占据正确的空间，防止布局抖动
 *   - img.loading='lazy'：浏览器原生懒加载，只加载可视区域附近的图片
 *   - onload → 添加 .loaded 类 + 移除骨架屏
 *   - onerror → 使用随机参数重试加载（picsum 偶有失败）
 */
function createCardEl(data) {
  // --- 创建卡片容器 ---
  var card = document.createElement('div');
  card.className = 'card';
  // 将高宽比设为 CSS 自定义属性，供 CSS aspect-ratio 使用
  card.style.setProperty('--card-ratio', data.ratio);

  // --- 创建骨架屏（shimmer 动画占位）---
  var skeleton = document.createElement('div');
  skeleton.className = 'card-skeleton';

  // --- 创建图片元素 ---
  var img = document.createElement('img');
  img.className = 'card-img';
  img.src = data.imgUrl;
  img.alt = data.title;
  img.loading = 'lazy';   // 启用浏览器原生懒加载
  // 图片加载成功后：淡入显示 + 移除骨架屏
  img.onload = function() {
    img.classList.add('loaded');
    skeleton.remove();
  };
  // 图片加载失败时：用随机种子重试（避免缓存问题）
  img.onerror = function() {
    img.src = 'https://picsum.photos/' + data.imgWidth + '/' +
              data.imgHeight + '?random=' + rand(1, 99999);
  };

  // --- 创建悬停浮层（默认隐藏，CSS :hover 显示）---
  var overlay = document.createElement('div');
  overlay.className = 'card-overlay';
  // 拼接 innerHTML：用 escapeHtml() 转义文本，防止 XSS
  overlay.innerHTML =
    '<h3 class="card-title">' + escapeHtml(data.title) + '</h3>' +
    '<p class="card-desc">'  + escapeHtml(data.desc)  + '</p>' +
    '<div class="card-meta">' +
      '<span class="card-tag">' + escapeHtml(data.tag) + '</span>' +
      '<span>' + data.imgWidth + '\u00d7' + data.imgHeight + '</span>' +
      // \u00d7 是 × 乘号的 Unicode 转义
    '</div>';

  // --- 组装卡片 ---
  card.appendChild(img);       // 1. 图片（底层）
  card.appendChild(skeleton);  // 2. 骨架屏（覆盖在图片上）
  card.appendChild(overlay);   // 3. 浮层（最上层，hover 显示）

  // --- 点击事件：弹出 Toast 提示 ---
  card.addEventListener('click', function() {
    showToast('\u{1F4F7} ' + data.title);  // \u{1F4F7} = 📷 emoji
  });

  return card;  // 返回组装好的卡片 DOM 元素
}

// ================================================================
// 8️⃣  页面渲染 — 将卡片批量插入瀑布流
// ================================================================

/**
 * 将一批卡片数据渲染并追加到瀑布流容器
 *
 * @param {Array} dataList - 卡片数据数组
 *
 * 性能优化：使用 DocumentFragment（文档片段）
 *   - 片段在内存中操作，不触发页面重排
 *   - 最后一次性 appendChild(fragment) 到 DOM
 *   - 只产生一次回流（reflow），而非每张卡片都回流一次
 */
function appendCards(dataList) {
  var fragment = document.createDocumentFragment();
  dataList.forEach(function(d) {
    fragment.appendChild(createCardEl(d));
  });
  masonry.appendChild(fragment);
}


// ================================================================
// 9️⃣  无限滚动加载 — 核心机制
// ================================================================

/**
 * 加载下一页卡片
 *
 * 流程：
 *   1. 检查"加载锁" isLoading：如果正在加载中，直接返回（防并发）
 *   2. 检查 allLoaded：如果已加载全部，直接返回
 *   3. 上锁 → 显示加载指示器 → 模拟网络延迟 → 生成数据 → 追加卡片
 *   4. 如果达到 MAX_ITEMS → 显示"已全部加载" → 永久停止
 *   5. 解锁
 *
 * 模拟延迟 (300-800ms)：
 *   让用户能感知到"正在加载"的状态，也让骨架屏有时间展示
 *   真实项目中应改为 fetch() 从后端 API 获取数据
 */
function loadMore() {
  // ===== 守卫条件 =====
  if (isLoading) return;   // 正在加载中，跳过（防止重复请求）
  if (allLoaded) return;   // 已加载全部，不再加载

  // ===== 上锁 & 显示加载指示器 =====
  isLoading = true;
  loaderArea.style.display = 'flex';  // 确保 spinner 可见

  // ===== 模拟异步加载（真实项目用 fetch/axios 替代）=====
  setTimeout(function() {
    var batch = generateBatch(PAGE_SIZE);  // 生成 12 张卡片数据
    appendCards(batch);                     // 渲染到页面
    page++;                                 // 页码 +1

    // 判断是否达到上限
    if (masonry.children.length >= MAX_ITEMS) {
      allLoaded = true;     // 标记全部加载完毕
      // 替换加载指示器为完成提示
      loaderArea.innerHTML =
        '<div class="all-loaded">' +
        '<span>\u2728</span> 已展示全部 ' + MAX_ITEMS +
        ' 张图片，感谢浏览！' +
        '</div>';
      // \u2728 = ✨ emoji
    }

    isLoading = false;  // 解锁，允许下次触发
  }, rand(300, 800));   // 随机 0.3~0.8 秒延迟
}

// ================================================================
// 🔟  IntersectionObserver — 滚动检测引擎
// ================================================================

/**
 * IntersectionObserver 是浏览器原生 API，用于检测元素与视口的交叉状态
 *
 * 配置：
 *   rootMargin: '300px'  → 视口向外扩展 300px 的"缓冲区"
 *    含义：当 loaderArea 距离视口底部还有 300px 时就触发回调
 *    效果：用户还没滚动到底部，新内容已开始加载（体验更流畅）
 *   threshold: 0         → 任意可见比例都触发（哪怕只露出 1px）
 *
 * 回调逻辑：
 *   每个观察到的交叉事件 entries 中，如果 isIntersecting 为 true
 *   （即 loaderArea 进入扩展后的视口范围），就触发 loadMore()
 */
var observer = new IntersectionObserver(function(entries) {
  entries.forEach(function(entry) {
    // entry.isIntersecting: 目标元素是否与视口（含 rootMargin）相交
    if (entry.isIntersecting && !isLoading && !allLoaded) {
      loadMore();  // 触底 → 加载更多
    }
  });
}, {
  rootMargin: '300px',  // 提前 300px 触发（预加载缓冲区）
  threshold: 0           // 0 = 只要有一像素进入就开始加载
});

// 开始观察 loaderArea（底部加载指示器）
observer.observe(loaderArea);

// ================================================================
// 1️⃣1️⃣  滚动事件监听 — 回到顶部按钮 + 兜底触发
// ================================================================

/**
 * 滚动事件处理：
 *   ① 控制"回到顶部"按钮的显隐
 *   ② 作为 IntersectionObserver 的兜底补充
 *
 * 为什么需要兜底？
 *   某些极端情况（快速滚动、resize 等）下 IntersectionObserver 可能漏触发
 *   这里用防抖 (debounce) 方式额外检测一次，确保不会漏加载
 *
 * 防抖原理：
 *   scroll 事件触发频率极高（每秒几十次），每次都 getBoundingClientRect
 *   会严重影响性能。用 setTimeout + clearTimeout 实现防抖：
 *   → 每次滚动都重置计时器
 *   → 只有停止滚动 200ms 后才真正执行检测
 */
var scrollTimer;  // 防抖定时器引用
window.addEventListener('scroll', function() {
  // ① 回到顶部按钮：滚动超过 600px 时显示
  if (window.scrollY > 600) {
    backToTopBtn.classList.add('visible');
  } else {
    backToTopBtn.classList.remove('visible');
  }

  // ② 防抖检测：兜底加载
  clearTimeout(scrollTimer);           // 清除上一次的定时器
  scrollTimer = setTimeout(function() {  // 设置新的 200ms 定时器
    var rect = loaderArea.getBoundingClientRect();
    // 如果 loaderArea 在视口下方 400px 以内（含缓冲区）
    if (rect.top < window.innerHeight + 400 && !isLoading && !allLoaded) {
      loadMore();
    }
  }, 200);
}, { passive: true });  // passive: true → 不调用 preventDefault，滚动更流畅

// --- 回到顶部按钮点击事件 ---
backToTopBtn.addEventListener('click', function() {
  window.scrollTo({ top: 0, behavior: 'smooth' });  // 平滑滚动到顶部
});

// ================================================================
// 1️⃣2️⃣  Toast 轻提示 — 卡片点击反馈
// ================================================================

/**
 * Toast 弹窗机制：
 *   - 每次调用会清除上一次的定时器（防止多个 toast 叠加）
 *   - 添加 .show 类触发 CSS 过渡动画
 *   - 1.5 秒后自动消失
 */
var toastTimer;
function showToast(msg) {
  clearTimeout(toastTimer);               // 清除上一次的自动关闭定时器
  toastEl.textContent = msg;              // 设置消息文本
  toastEl.classList.add('show');          // 触发淡入动画
  toastTimer = setTimeout(function() {
    toastEl.classList.remove('show');     // 1.5 秒后触发淡出
  }, 1500);
}

// 按 ESC 键可手动关闭 Toast
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    toastEl.classList.remove('show');
  }
});

// ================================================================
// 1️⃣3️⃣  初始化 & 启动
// ================================================================

/**
 * init() — 首次加载
 * 页面打开时立即生成并渲染第一页（12 张）卡片
 */
function init() {
  appendCards(generateBatch(PAGE_SIZE));  // 生成 + 渲染首批卡片
  page++;                                  // 页码置为 1
}

// --- 启动应用 ---
init();
// 调试信息（打开浏览器控制台可见）
console.log('\u{1F680} 瀑布流图片卡片墙已就绪！');

// ================================================================
// 🏁  IIFE 闭合 — 立即执行
// ================================================================
})();

