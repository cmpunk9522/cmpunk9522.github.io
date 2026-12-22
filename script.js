/**
 * 瀑布流图片卡片墙 — 支持手机相册版本
 * 功能：无限滚动 + 本地照片上传 + 拍照
 */
(function(){
'use strict';

var aspectRatios=[{w:800,h:600},{w:600,h:800},{w:900,h:600},{w:600,h:900},{w:800,h:800},{w:1000,h:667},{w:667,h:1000},{w:800,h:500},{w:500,h:750},{w:700,h:700},{w:900,h:700},{w:600,h:950},{w:850,h:550},{w:650,h:850},{w:750,h:600},{w:550,h:800},{w:1000,h:800},{w:600,h:700},{w:950,h:650},{w:500,h:900}];
var titles=['晨曦微光中的山谷','城市霓虹之夜','海岸线的低语','静谧森林小径','复古街头咖啡馆','雪山之巅的日出','日本京都的秋叶','威尼斯水巷泛舟','冰岛极光幻境','沙漠中的绿洲','巴厘岛的梯田','巴黎铁塔落日','挪威峡湾晨雾','樱花树下的猫','夜幕下的灯塔','热带雨林的瀑布','托斯卡纳的葡萄园','呼伦贝尔草原','马尔代夫的蓝洞','纽约中央公园','大堡礁珊瑚群','阿尔卑斯山小屋','敦煌鸣沙山','圣托里尼白房子','新西兰霍比屯','亚马逊河日出','普罗旺斯薰衣草田','富士山与红叶','吴哥窟剪影','悉尼歌剧院夜景','蓝花楹盛开的街道','土耳其棉花堡','挪威罗弗敦群岛'];
var descs=['清晨第一缕阳光穿透薄雾，照亮了整个山谷，宁静而美好。','城市在夜晚展现出截然不同的魅力，霓虹灯点亮了每一条街道。','海浪轻拍着礁石，像是在诉说着古老的传说，令人心旷神怡。','阳光透过茂密的树叶，在地面洒下斑驳的光影。','老城区的这家咖啡馆已经开了三十年，每一块砖都承载着故事。','站在海拔四千米的山巅，迎接那一刻的辉煌。','秋日的京都，红叶似火，古寺掩映其中，一步一景皆是画卷。','坐着贡多拉穿行在古老的河道中，恍若隔世。','绿色与紫色的光带在夜空中舞动，大自然的奇观令人叹为观止。','在无垠的荒漠中，突然出现的一片绿色湖泊，那是生命的奇迹。','层层叠叠的梯田宛如大地的指纹，记录着世代农耕人的智慧。','夕阳将铁塔染成金色，站在蒙马特高地远眺，浪漫至极。','晨雾缭绕在峡湾之上，如同仙境一般，让人流连忘返。','樱花飘落的季节，一只慵懒的猫咪躺在树下，画面治愈人心。','孤独的灯塔在夜幕中闪烁着光芒，为归航的船只指引方向。','奔腾而下的瀑布在热带丛林中轰鸣，水雾在阳光中形成彩虹。'];
var tags=['自然风光','城市','海洋','森林','街拍','雪山','秋色','水城','极光','沙漠','田园','建筑','日出','动物','夜景','瀑布','草原','海滩','岛屿','古建'];

// ================================================================
// 1️⃣  IIFE — 立即执行函数表达式
//     创建一个独立的作用域，所有变量/函数都封装在这个闭包内部
//     避免变量泄露到全局 window 对象，防止命名冲突
//     格式: (function(){ ... })();  → 定义后立即调用
// ================================================================
(function(){
'use strict';  // 开启严格模式：禁止未声明变量、静默错误等

// ================================================================
// 2️⃣  数据源定义 — 所有可供抽选的素材池
// ================================================================

// ---【图片宽高比预设】---
// 每张图片向 picsum.photos 请求时会指定 w × h 像素尺寸
// 20 种不同比例 → 瀑布流天然高低错落、不规则排列
// 纵图 (h>w) 会让卡片变高，横图 (w>h) 让卡片变矮
var aspectRatios = [
  {w:800,h:600},   // 4:3   标准横图
  {w:600,h:800},   // 3:4   标准竖图（手机壁纸比例）
  {w:900,h:600},   // 3:2   宽横图（经典摄影比例）
  {w:600,h:900},   // 2:3   高竖图
  {w:800,h:800},   // 1:1   正方形（Instagram 风格）
  {w:1000,h:667},  // ~3:2  超宽横图（电影画幅）
  {w:667,h:1000},  // ~2:3  超高竖图
  {w:800,h:500},   // 8:5   宽横图
  {w:500,h:750},   // 2:3   竖图
  {w:700,h:700},   // 1:1   正方形
  {w:900,h:700},   // ~1.3:1 横图
  {w:600,h:950},   // 高竖图
  {w:850,h:550},   // 宽横图
  {w:650,h:850},   // 竖图
  {w:750,h:600},   // 5:4   微横图
  {w:550,h:800},   // 竖图
  {w:1000,h:800},  // 5:4   横图
  {w:600,h:700},   // 近似方形偏竖
  {w:950,h:650},   // 横图
  {w:500,h:900}    // 超竖图（全景竖构图）
];

// ---【卡片标题】--- 33 条，随机抽取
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

// ---【卡片简介】--- 16 条，悬停时展示在标题下方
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

// ---【标签】--- 20 种分类
var tags = [
  '自然风光','城市','海洋','森林','街拍',
  '雪山','秋色','水城','极光','沙漠',
  '田园','建筑','日出','动物','夜景',
  '瀑布','草原','海滩','岛屿','古建'
];

// ================================================================
// 2️⃣ 数据源定义
// ================================================================

// --- 图片宽高比预设数组 ---
// 每张卡片从 picsum.photos 请求图片时指定宽高 (w × h)
// 覆盖 20 种宽高比 => 瀑布流高低错落、不规则的视觉效果
// 格式: {w:宽度px, h:高度px}
var aspectRatios = [
  {w:800,h:600},   // 4:3   标准横图
  {w:600,h:800},   // 3:4   标准竖图（手机壁纸比例）
  {w:900,h:600},   // 3:2   宽横图（常见摄影比例）
  {w:600,h:900},   // 2:3   高竖图
  {w:800,h:800},   // 1:1   正方形（Instagram 风格）
  {w:1000,h:667},  // ~3:2  超宽横图
  {w:667,h:1000},  // ~2:3  超高竖图
  {w:800,h:500},   // 8:5   宽横图
  {w:500,h:750},   // 2:3   竖图
  {w:700,h:700},   // 1:1   正方形
  {w:900,h:700},   // ~1.3:1 横图
  {w:600,h:950},   // 高竖图
  {w:850,h:550},   // 宽横图
  {w:650,h:850},   // 竖图
  {w:750,h:600},   // 5:4   微横图
  {w:550,h:800},   // 竖图
  {w:1000,h:800},  // 5:4   横图
  {w:600,h:700},   // 近似方形偏竖
  {w:950,h:650},   // 横图
  {w:500,h:900}    // 超竖图（纵向全景）
];

// --- 卡片标题库（33条） ---
// 生成卡片时随机抽取一条作为图片标题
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

// --- 卡片描述库（16条） ---
// 悬停时在标题下方展示的简介文案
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

// --- 标签库（20种） ---
// 标识图片的分类主题
var tags = [
  '自然风光','城市','海洋','森林','街拍',
  '雪山','秋色','水城','极光','沙漠',
  '田园','建筑','日出','动物','夜景',
  '瀑布','草原','海滩','岛屿','古建'
];

// ==========================================================
// 2️⃣ 图片宽高比预设数组
//    用于生成不同形状的卡片，让瀑布流高低错落有致
//    w = 图片宽度(像素)  h = 图片高度(像素)
//    涵盖：横图(4:3, 3:2)、竖图(3:4, 2:3)、方图(1:1) 等
// ==========================================================
var aspectRatios=[
  {w:800,h:600},   // 4:3   标准横图
  {w:600,h:800},   // 3:4   标准竖图
  {w:900,h:600},   // 3:2   宽横图
  {w:600,h:900},   // 2:3   高竖图
  {w:800,h:800},   // 1:1   正方形
  {w:1000,h:667},  // ~3:2  超宽横图
  {w:667,h:1000},  // ~2:3  超高竖图
  {w:800,h:500},   // 8:5   宽横图
  {w:500,h:750},   // 2:3   竖图
  {w:700,h:700},   // 1:1   正方形
  {w:900,h:700},   // ~1.3:1 横图
  {w:600,h:950},   // 高竖图
  {w:850,h:550},   // 宽横图
  {w:650,h:850},   // 竖图
  {w:750,h:600},   // 5:4   微横图
  {w:550,h:800},   // 竖图
  {w:1000,h:800},  // 5:4   横图
  {w:600,h:700},   // 近似方形偏竖
  {w:950,h:650},   // 横图
  {w:500,h:900}    // 超竖图
];

var titles=[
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

var descs=[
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


var tags=[
  '自然风光','城市','海洋','森林','街拍',
  '雪山','秋色','水城','极光','沙漠',
  '田园','建筑','日出','动物','夜景',
  '瀑布','草原','海滩','岛屿','古建'
];

var usedPicIds=new Set();
var page=0, isLoading=false, allLoaded=false;
var PAGE_SIZE=12, MAX_ITEMS=1200;

var masonry=document.getElementById('masonry');
var loaderArea=document.getElementById('loaderArea');
var backToTopBtn=document.getElementById('backToTop');
var toastEl=document.getElementById('toast');


function rand(min,max){return Math.floor(Math.random()*(max-min+1))+min}
function pickRandom(arr){return arr[rand(0,arr.length-1)]}

function getUniquePicId(){
  var id, attempts=0;
  do{ id=rand(1,900); attempts++; }
  while(usedPicIds.has(id) && attempts<100);
  usedPicIds.add(id);
  return id;
}

function generateCardData(){
  var r=pickRandom(aspectRatios);
  var id=getUniquePicId();
  return {
    imgUrl: 'https://picsum.photos/id/'+id+'/'+r.w+'/'+r.h,
    imgWidth: r.w,
    imgHeight: r.h,
    ratio: (r.h/r.w).toFixed(4),
    title: pickRandom(titles),
    desc: pickRandom(descs),
    tag: pickRandom(tags)
  };
}

function generateBatch(n){
  var b=[];
  for(var i=0;i<n;i++) b.push(generateCardData());
  return b;
}

function escapeHtml(str){
  var d=document.createElement('div');
  d.textContent=str;
  return d.innerHTML;
}

function createCardEl(data){
  var card=document.createElement('div');
  card.className='card';
  card.style.setProperty('--card-ratio', data.ratio);

  var skeleton=document.createElement('div');
  skeleton.className='card-skeleton';

  var img=document.createElement('img');
  img.className='card-img';
  img.src=data.imgUrl;
  img.alt=data.title;
  img.loading='lazy';
  img.onload=function(){
    img.classList.add('loaded');
    skeleton.remove();
  };
  img.onerror=function(){
    img.src='https://picsum.photos/'+data.imgWidth+'/'+data.imgHeight+'?random='+rand(1,99999);
  };

  var overlay=document.createElement('div');
  overlay.className='card-overlay';
  overlay.innerHTML=
    '<h3 class="card-title">'+escapeHtml(data.title)+'</h3>'+
    '<p class="card-desc">'+escapeHtml(data.desc)+'</p>'+
    '<div class="card-meta">'+
    '<span class="card-tag">'+escapeHtml(data.tag)+'</span>'+
    '<span>'+data.imgWidth+'\u00d7'+data.imgHeight+'</span>'+
    '</div>';

  card.appendChild(img);
  card.appendChild(skeleton);
  card.appendChild(overlay);

  card.addEventListener('click', function(){
    showToast('\u{1F4F7} '+data.title);
  });

  return card;
}

function appendCards(dataList){
  var frag=document.createDocumentFragment();
  dataList.forEach(function(d){
    frag.appendChild(createCardEl(d));
  });
  masonry.appendChild(frag);
}

function loadMore(){
  if(isLoading || allLoaded) return;
  isLoading=true;
  loaderArea.style.display='flex';

  setTimeout(function(){
    var batch=generateBatch(PAGE_SIZE);
    appendCards(batch);
    page++;
    if(masonry.children.length >= MAX_ITEMS){
      allLoaded=true;
      loaderArea.innerHTML='<div class="all-loaded"><span>\u2728</span> \u5df2\u5c55\u793a\u5168\u90e8 '+MAX_ITEMS+' \u5f20\u56fe\u7247\uff0c\u611f\u8c22\u6d4f\u89c8\uff01</div>';
    }
    isLoading=false;
  }, rand(300, 800));
}

var observer=new IntersectionObserver(function(entries){
  entries.forEach(function(e){
    if(e.isIntersecting && !isLoading && !allLoaded) loadMore();
  });
}, {rootMargin:'300px', threshold:0});

observer.observe(loaderArea);

var scrollTimer;
window.addEventListener('scroll', function(){
  if(window.scrollY > 600)
    backToTopBtn.classList.add('visible');
  else
    backToTopBtn.classList.remove('visible');

  clearTimeout(scrollTimer);
  scrollTimer=setTimeout(function(){
    var r=loaderArea.getBoundingClientRect();
    if(r.top < window.innerHeight+400 && !isLoading && !allLoaded)
      loadMore();
  }, 200);
}, {passive:true});

backToTopBtn.addEventListener('click', function(){
  window.scrollTo({top:0, behavior:'smooth'});
});

var toastTimer;
function showToast(msg){
  clearTimeout(toastTimer);
  toastEl.textContent=msg;
  toastEl.classList.add('show');
  toastTimer=setTimeout(function(){
    toastEl.classList.remove('show');
  }, 1500);
}

document.addEventListener('keydown', function(e){
  if(e.key==='Escape') toastEl.classList.remove('show');
});

function init(){
  appendCards(generateBatch(PAGE_SIZE));
  page++;
}

init();
console.log('\u{1F680} \u7011\u5e03\u6d41\u56fe\u7247\u5361\u7247\u5899\u5df2\u5c31\u7eea\uff01');
})();
