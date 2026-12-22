/**
 * 瀑布流图片卡片墙 v2 — 支持手机相册上传 + 拍照
 */
(function(){
'use strict';

/* ========== 数据源 ========== */
var aspectRatios=[{w:800,h:600},{w:600,h:800},{w:900,h:600},{w:600,h:900},{w:800,h:800},{w:1000,h:667},{w:667,h:1000},{w:800,h:500},{w:500,h:750},{w:700,h:700},{w:900,h:700},{w:600,h:950},{w:850,h:550},{w:650,h:850},{w:750,h:600},{w:550,h:800},{w:1000,h:800},{w:600,h:700},{w:950,h:650},{w:500,h:900}];
var titles=['晨曦微光中的山谷','城市霓虹之夜','海岸线的低语','静谧森林小径','复古街头咖啡馆','雪山之巅的日出','日本京都的秋叶','威尼斯水巷泛舟','冰岛极光幻境','沙漠中的绿洲','巴厘岛的梯田','巴黎铁塔落日','挪威峡湾晨雾','樱花树下的猫','夜幕下的灯塔','热带雨林的瀑布','托斯卡纳的葡萄园','呼伦贝尔草原','马尔代夫的蓝洞','纽约中央公园','大堡礁珊瑚群','阿尔卑斯山小屋','敦煌鸣沙山','圣托里尼白房子','新西兰霍比屯','亚马逊河日出','普罗旺斯薰衣草田','富士山与红叶','吴哥窟剪影','悉尼歌剧院夜景','蓝花楹盛开的街道','土耳其棉花堡','挪威罗弗敦群岛'];
var descs=['清晨第一缕阳光穿透薄雾，照亮了整个山谷，宁静而美好。','城市在夜晚展现出截然不同的魅力，霓虹灯点亮了每一条街道。','海浪轻拍着礁石，像是在诉说着古老的传说，令人心旷神怡。','阳光透过茂密的树叶，在地面洒下斑驳的光影。','老城区的这家咖啡馆已经开了三十年，每一块砖都承载着故事。','站在海拔四千米的山巅，迎接那一刻的辉煌。','秋日的京都，红叶似火，古寺掩映其中，一步一景皆是画卷。','坐着贡多拉穿行在古老的河道中，恍若隔世。','绿色与紫色的光带在夜空中舞动，大自然的奇观令人叹为观止。','在无垠的荒漠中，突然出现的一片绿色湖泊，那是生命的奇迹。','层层叠叠的梯田宛如大地的指纹，记录着世代农耕人的智慧。','夕阳将铁塔染成金色，站在蒙马特高地远眺，浪漫至极。','晨雾缭绕在峡湾之上，如同仙境一般，让人流连忘返。','樱花飘落的季节，一只慵懒的猫咪躺在树下，画面治愈人心。','孤独的灯塔在夜幕中闪烁着光芒，为归航的船只指引方向。','奔腾而下的瀑布在热带丛林中轰鸣，水雾在阳光中形成彩虹。'];
var tags=['自然风光','城市','海洋','森林','街拍','雪山','秋色','水城','极光','沙漠','田园','建筑','日出','动物','夜景','瀑布','草原','海滩','岛屿','古建'];

/* ========== 全局状态 ========== */
var usedPicIds=new Set();
var page=0,isLoading=false,allLoaded=false;
var PAGE_SIZE=12,MAX_ITEMS=120;
var localCardCount=0;
var toastTimer;   // Toast 定时器
var scrollTimer;  // 滚动防抖定时器

/* ========== DOM 引用 ========== */
var masonry=document.getElementById('masonry');
var loaderArea=document.getElementById('loaderArea');
var backToTopBtn=document.getElementById('backToTop');
var toastEl=document.getElementById('toast');
var fileInput=document.getElementById('fileInput');
var btnUpload=document.getElementById('btnUpload');
var btnCamera=document.getElementById('btnCamera');


/* ========== 工具函数 ========== */
function rand(min,max){return Math.floor(Math.random()*(max-min+1))+min}
function pickRandom(arr){return arr[rand(0,arr.length-1)]}
function escapeHtml(str){var d=document.createElement('div');d.textContent=str;return d.innerHTML}
function formatSize(bytes){if(bytes<1024)return bytes+' B';if(bytes<1048576)return (bytes/1024).toFixed(1)+' KB';return (bytes/1048576).toFixed(1)+' MB'}

/* ========== 图片尺寸读取（本地文件用）========== */
function getImageDimensions(url,callback){
  var img=new Image();
  img.onload=function(){callback(img.naturalWidth,img.naturalHeight)};
  img.onerror=function(){callback(800,600)}; // 失败回退默认 4:3
  img.src=url;
}

/* ========== picsum 数据生成 ========== */
function getUniquePicId(){var id,a=0;do{id=rand(1,900);a++}while(usedPicIds.has(id)&&a<100);usedPicIds.add(id);return id}

/* ========== 卡片 DOM 创建 ========== */
function createCardEl(data){
  var card=document.createElement('div');
  card.className='card';
  card.style.setProperty('--card-ratio',data.ratio);
  var skeleton=document.createElement('div');skeleton.className='card-skeleton';
  var img=document.createElement('img');img.className='card-img';
  img.src=data.imgUrl;img.alt=data.title;img.loading='lazy';
  img.onload=function(){img.classList.add('loaded');skeleton.remove()};
  img.onerror=function(){img.src='https://picsum.photos/'+data.imgWidth+'/'+data.imgHeight+'?random='+rand(1,99999)};
  var overlay=document.createElement('div');overlay.className='card-overlay';
  overlay.innerHTML='<h3 class="card-title">'+escapeHtml(data.title)+'</h3><p class="card-desc">'+escapeHtml(data.desc)+'</p><div class="card-meta"><span class="card-tag">'+escapeHtml(data.tag)+'</span><span>'+data.imgWidth+'\u00d7'+data.imgHeight+'</span></div>';
  card.appendChild(img);card.appendChild(skeleton);card.appendChild(overlay);
  card.addEventListener('click',function(){showToast('\u{1F4F7} '+data.title)});
  return card;
}

function appendCards(dataList){
  var frag=document.createDocumentFragment();
  dataList.forEach(function(d){frag.appendChild(createCardEl(d))});
  masonry.appendChild(frag);
}


/* ========== 无限滚动加载 ========== */
function loadMore(){
  if(isLoading||allLoaded)return;
  isLoading=true;loaderArea.style.display='flex';
  setTimeout(function(){
    var batch=generateBatch(PAGE_SIZE);appendCards(batch);page++;
    if(masonry.children.length>=MAX_ITEMS){allLoaded=true;loaderArea.innerHTML='<div class="all-loaded"><span>\u2728</span> 已展示全部 '+MAX_ITEMS+' 张图片，感谢浏览！</div>'}
    isLoading=false;
  },rand(300,800));
}

var observer=new IntersectionObserver(function(entries){
  entries.forEach(function(e){if(e.isIntersecting&&!isLoading&&!allLoaded)loadMore()});
},{rootMargin:'300px',threshold:0});
observer.observe(loaderArea);

/* ========== 滚动 & 回到顶部 ========== */
window.addEventListener('scroll',function(){
  if(window.scrollY>600)backToTopBtn.classList.add('visible');else backToTopBtn.classList.remove('visible');
  clearTimeout(scrollTimer);scrollTimer=setTimeout(function(){var r=loaderArea.getBoundingClientRect();if(r.top<window.innerHeight+400&&!isLoading&&!allLoaded)loadMore()},200);
},{passive:true});
backToTopBtn.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'})});

/* ========== Toast 提示 ========== */
function showToast(msg){clearTimeout(toastTimer);toastEl.textContent=msg;toastEl.classList.add('show');toastTimer=setTimeout(function(){toastEl.classList.remove('show')},1500)}
document.addEventListener('keydown',function(e){if(e.key==='Escape')toastEl.classList.remove('show')});

/* ================================================================
   🆕 本地照片上传模块
   ================================================================
   支持两种方式：
     ① "添加照片" → 弹出系统相册选择器，允许多选
     ② "拍照"    → 直接打开后置摄像头拍摄
   
   流程：
     FileList → URL.createObjectURL → getImageDimensions
     → 拼 cardData → prependCard (插入瀑布流顶部)
     → 卡片带金色边框标识 card-local 类
   ================================================================ */

/* 点击"添加照片"按钮 → 去掉 capture 限制 → 弹出相册 */
btnUpload.addEventListener('click',function(){
  fileInput.removeAttribute('capture');
  fileInput.click();
});

/* 点击"拍照"按钮 → 加 capture=environment → 打开后置摄像头 */
btnCamera.addEventListener('click',function(){
  fileInput.setAttribute('capture','environment');
  fileInput.click();
});

/* 用户选完文件/拍完照后触发 */
fileInput.addEventListener('change',function(e){
  var files=e.target.files;  // FileList（用户选中的所有文件）
  if(!files.length)return;
  
  localCardCount+=files.length;
  showToast('\u{1F4F7} 已选择 '+files.length+' 张照片');
  
  for(var i=0;i<files.length;i++){
    (function(file){
      /* URL.createObjectURL 把本地文件转为浏览器可访问的 blob URL
         格式如：blob:http://localhost/xxx-xxx-xxx
         仅在当前页面生命周期有效，刷新后失效 */
      var blobUrl=URL.createObjectURL(file);
      
      /* 先读图片真实宽高（确定瀑布流的 aspect-ratio）
         再创建卡片数据并插入 */
      getImageDimensions(blobUrl,function(width,height){
        prependCard({
          imgUrl:blobUrl,
          imgWidth:width,
          imgHeight:height,
          ratio:(height/width).toFixed(4),
          title:file.name,               // 用文件名做标题
          desc:formatSize(file.size),     // 用文件大小做描述
          tag:'\u6211\u7684\u76f8\u518c'  // "我的相册"
        });
      });
    })(files[i]);
  }
  
  /* 清空 input，允许重复选择同一文件 */
  fileInput.value='';
});

/* ========== 启动应用 ========== */
(function init(){
  appendCards(generateBatch(PAGE_SIZE));
  page++;
})();
console.log('\u{1F680} 瀑布流 v2 已就绪（支持相册上传）！');
})();

