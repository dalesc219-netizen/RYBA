/* V8 garage. Delegated interactions survive the game engine's menu reconstruction. */
(function(){
 'use strict';
 var catalog=window.RallyCatalog, menu=document.getElementById('menu');
 if(!catalog||!menu)return;
 var cfg={mode:'rescue',carId:catalog.cars[0].id,trackId:catalog.tracks[0].id,color:'original',wheels:'classic',tires:'road',lights:'standard',glass:'clear'},perCar={},familyChoice={},panel=null,scheduled=false,previewSerial=0;
 try{var saved=JSON.parse(localStorage.getItem('misha-v8-garage')||'{}');Object.keys(cfg).forEach(function(k){if(typeof saved[k]==='string')cfg[k]=saved[k];});perCar=saved.perCar||{};familyChoice=saved.familyChoice||{};}catch(e){}
 function save(){try{var s={};Object.keys(cfg).forEach(function(k){s[k]=cfg[k];});s.perCar=perCar;s.familyChoice=familyChoice;localStorage.setItem('misha-v8-garage',JSON.stringify(s));}catch(e){}}
 function q(s,r){return (r||menu).querySelector(s);}
 function list(s,r){return Array.prototype.slice.call((r||menu).querySelectorAll(s));}
 function car(){return catalog.cars.filter(function(x){return x.id===cfg.carId;})[0]||catalog.cars[0];}
 function familyCars(){return catalog.cars.filter(function(a){return a.family===car().family;});}
 function track(){return catalog.tracks.filter(function(x){return x.id===cfg.trackId;})[0]||catalog.tracks[0];}
 function attr(el,k,v){if(el&&el.getAttribute(k)!==v)el.setAttribute(k,v);}
 function pressed(el,v){attr(el,'aria-pressed',String(!!v));}
 var groups={color:'Цвет',wheels:'Диски',tires:'Шины',lights:'Фары',glass:'Стёкла'};
 var vals={classic:'Стандарт',sport:'Спорт',black:'Чёрные',rally:'Ралли',road:'Дорога',gravel:'Грунт',winter:'Зима',standard:'Обычные',warm:'Тёплые',white:'Белые',clear:'Прозрачные',light:'Светлые',dark:'Тёмные',original:'Заводской'};
 var colors={'#24282d':'Чёрный','#274c36':'Зелёный','#3c63c4':'Синий','#d1453c':'Красный','#e4c95c':'Жёлтый','#f0f3f5':'Белый','#9d93c8':'Сиреневый'};
 function esc(str){return String(str||'').replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c];});}
 function ensure(){
   var page=q('#rallyPage'); if(!page)return;
   if(!q('.rally-hero',page)){
     page.innerHTML='<div class="rally-split"><section class="rally-main"><div class="section-title"><span>1</span><h2>Выбери машину</h2></div><div class="rally-hero"><img class="rally-preview" alt=""><button class="rally-nav prev" data-car-step="-1" aria-label="Предыдущая машина">‹</button><button class="rally-nav next" data-car-step="1" aria-label="Следующая машина">›</button><div class="rally-label"><strong></strong><span></span></div></div></section><section class="rally-choices"><div class="section-title"><span>2</span><h2>Выбери трассу</h2></div><div class="rally-tracks">'+catalog.tracks.map(function(t){return '<button class="rally-track" data-rally-track="'+esc(t.id)+'" style="background-image:url('+esc(t.thumb)+')" aria-label="'+esc(t.label)+'"><b>'+esc(t.icon)+' '+esc(t.label)+'</b></button>';}).join('')+'</div></section></div><div class="rally-families" aria-label="Марки автомобилей">'+catalog.families.map(function(f){return '<button class="rally-family" data-family="'+esc(f)+'" aria-label="'+esc(f)+'">'+esc(f)+'</button>';}).join('')+'</div><div class="rally-car-list" aria-label="Модели выбранной марки">'+catalog.cars.map(function(c){return '<button class="rally-car" data-rally-car="'+esc(c.id)+'" aria-label="'+esc(c.label)+'"><img loading="lazy" data-src="'+esc(c.preview)+'" alt=""><span>'+esc(c.family)+' '+esc(c.year||c.name.replace(c.family,'').trim())+'</span></button>';}).join('')+'</div>';
   }
   render();
 }
 function render(){
   if(!q('#rallyPage'))return;
   var rally=cfg.mode==='rally';
   q('#rallyPage').hidden=!rally; q('.rescue-page').hidden=rally;
   q('#rallyStart').hidden=!rally; q('#start').hidden=rally; q('#free').hidden=rally;
   list('[data-game-mode]').forEach(function(e){pressed(e,e.getAttribute('data-game-mode')===cfg.mode);});
   if(!rally)return;
   var a=car(), t=track(), hero=q('.rally-hero');
   if(!hero)return;
   var title=q('.rally-label strong'), sub=q('.rally-label span');
   if(title.textContent!==a.label)title.textContent=a.label;
   if(sub.textContent!==(t.icon+' '+t.label))sub.textContent=t.icon+' '+t.label;
   var bg='url("'+t.thumb+'")';if(hero.style.getPropertyValue('--rally-bg')!==bg)hero.style.setProperty('--rally-bg',bg);
   list('[data-family]').forEach(function(b){pressed(b,b.getAttribute('data-family')===a.family);});list('[data-rally-car]').forEach(function(b){var v=catalog.cars.filter(function(c){return c.id===b.getAttribute('data-rally-car');})[0];b.hidden=v.family!==a.family;pressed(b,v.id===a.id);if(!b.hidden){var im=b.querySelector('img');if(im&&!im.getAttribute('src'))im.setAttribute('src',im.getAttribute('data-src'));}});list('[data-car-step]').forEach(function(b){b.hidden=familyCars().length<2;});
   list('[data-rally-track]').forEach(function(b){pressed(b,b.getAttribute('data-rally-track')===t.id);});
   var pv=q('.rally-preview'), key=[a.id,cfg.color,cfg.wheels,cfg.tires,cfg.lights,cfg.glass].join('|');
   if(pv.getAttribute('data-preview-key')!==key){pv.setAttribute('data-preview-key',key);pv.alt=a.label;paint(pv,a,key);}
 }
 function paint(el,a,key){
   var token=++previewSerial, src=a.preview;el.src=src;
   var settings={asset:a.id+'_front',color:cfg.color,wheels:cfg.wheels,tires:cfg.tires,lights:cfg.lights,glass:cfg.glass};
   if(settings.color==='original'&&settings.wheels==='classic'&&settings.tires==='road'&&settings.lights==='standard'&&settings.glass==='clear'){var tp=q('.tuning-preview');if(tp)tp.src=src;return;}
   var image=new Image();
   image.onload=function(){
     if(token!==previewSerial||el.getAttribute('data-preview-key')!==key)return;
     var canvas=document.createElement('canvas'),sw=image.naturalWidth,sh=image.naturalHeight,ratio=Math.min(1,420/Math.max(sw,sh));canvas.width=Math.round(sw*ratio);canvas.height=Math.round(sh*ratio);
     var ctx=canvas.getContext('2d');ctx.drawImage(image,0,0,canvas.width,canvas.height);
     if(window.RallyPaint&&typeof window.RallyPaint.paint==='function'){window.RallyPaint.paint(canvas,image,settings,'front',function(){if(token===previewSerial&&el.getAttribute('data-preview-key')===key){window.RallyPaint.paint(canvas,image,settings,'front');try{el.src=canvas.toDataURL('image/png');var tp=q('.tuning-preview');if(tp)tp.src=el.src;}catch(e){}}});}
     else if(settings.color!=='original'){
       ctx.globalCompositeOperation='source-atop';ctx.globalAlpha=.46;ctx.fillStyle=settings.color;ctx.fillRect(0,canvas.height*.2,canvas.width,canvas.height*.56);
     }
     try{el.src=canvas.toDataURL('image/png');var tp=q('.tuning-preview');if(tp)tp.src=el.src;}catch(e){}
   };image.src=src;
 }
 function carSettings(id){
   if(!perCar||typeof perCar!=='object')perCar={};
   perCar[cfg.carId]={color:cfg.color,wheels:cfg.wheels,tires:cfg.tires,lights:cfg.lights,glass:cfg.glass};cfg.carId=id;familyChoice[car().family]=id;
   var data=perCar[id]||{};Object.keys(groups).forEach(function(k){cfg[k]=data[k]||({color:'original',wheels:'classic',tires:'road',lights:'standard',glass:'clear'})[k];});
   save();render();var b=q('[data-rally-car="'+id+'"]'), strip=q('.rally-car-list');if(b&&strip){if(b.offsetLeft<strip.scrollLeft)strip.scrollLeft=b.offsetLeft;else if(b.offsetLeft+b.offsetWidth>strip.scrollLeft+strip.clientWidth)strip.scrollLeft=b.offsetLeft+b.offsetWidth-strip.clientWidth;}
 }
 function closePanel(){
   if(!panel)return;
   if(panel.source&&panel.place&&panel.place.parentNode){panel.source.hidden=true;panel.place.parentNode.replaceChild(panel.source,panel.place);}
   if(panel.shade.parentNode)panel.shade.parentNode.removeChild(panel.shade);panel=null;
 }
 function tuningMarkup(){
   return Object.keys(groups).map(function(k){
     var options=catalog[k==='color'?'colors':k]||[];
     return '<section class="rally-tuning-row"><h3>'+groups[k]+'</h3>'+options.map(function(v){var swatch=v.charAt(0)==='#', label=colors[v]||vals[v]||v;return '<button class="'+(swatch?'rally-swatch':'')+'" data-tune="'+k+'" data-value="'+esc(v)+'" aria-label="'+esc(label)+'" aria-pressed="'+(cfg[k]===v)+'" '+(swatch?' style="background:'+v+'"':'')+'>'+ (swatch?'&nbsp;':esc(label))+'</button>';}).join('')+'</section>';
   }).join('');
 }
 function openPanel(name){
   closePanel();var source, heading={tuning:'Тюнинг',album:'Мой альбом',settings:'Настройки'}[name], shade=document.createElement('div'), content;
   shade.className='garage-panel-shade';shade.innerHTML='<section class="garage-panel" role="dialog" aria-modal="true" aria-label="'+heading+'"><header class="garage-panel-header"><h2>'+heading+'</h2><button class="small" data-panel-close aria-label="Закрыть">✕</button></header><div class="garage-panel-content"></div></section>';menu.appendChild(shade);content=q('.garage-panel-content',shade);
   panel={shade:shade,source:null,place:null};
   if(name==='tuning'&&cfg.mode==='rally'){content.innerHTML='<img class="tuning-preview" alt="'+esc(car().label)+'" src="'+esc(q('.rally-preview').src)+'">'+tuningMarkup();return;}
   source=q(name==='tuning'?'.rescue-tuning':name==='album'?'#stickerBook':'.garage-footer .settings');
   if(!source)return;
   var place=document.createElement('span');place.hidden=true;source.parentNode.replaceChild(place,source);source.hidden=false;content.appendChild(source);panel.source=source;panel.place=place;
 }
 menu.addEventListener('click',function(e){
   var target=e.target.closest('button');
   if(!target){if(panel&&e.target===panel.shade)closePanel();return;}
   if(target.hasAttribute('data-game-mode')){closePanel();cfg.mode=target.getAttribute('data-game-mode');save();render();return;}
   if(target.hasAttribute('data-panel')){openPanel(target.getAttribute('data-panel'));return;}
   if(target.hasAttribute('data-panel-close')){closePanel();return;}
   if(target.hasAttribute('data-family')){var f=target.getAttribute('data-family'), v=catalog.cars.filter(function(x){return x.family===f;}), old=familyChoice[f];carSettings(v.some(function(c){return c.id===old;})?old:v[0].id);return;}
   if(target.hasAttribute('data-rally-car')){carSettings(target.getAttribute('data-rally-car'));return;}
   if(target.hasAttribute('data-car-step')){var f=familyCars(), i=f.indexOf(car()), delta=+target.getAttribute('data-car-step');carSettings(f[(i+delta+f.length)%f.length].id);return;}
   if(target.hasAttribute('data-rally-track')){cfg.trackId=target.getAttribute('data-rally-track');save();render();return;}
   if(target.hasAttribute('data-tune')){var k=target.getAttribute('data-tune');cfg[k]=target.getAttribute('data-value');save();render();list('[data-tune="'+k+'"]').forEach(function(b){pressed(b,b.getAttribute('data-value')===cfg[k]);});return;}
   if(target.id==='rallyStart'){
     closePanel();save();if(window.RallyAPI&&window.RallyAPI.start)window.RallyAPI.start({carId:car().id,trackId:track().id,color:cfg.color,wheels:cfg.wheels,tires:cfg.tires,lights:cfg.lights,glass:cfg.glass,difficulty:q('#modeAdvanced')&&q('#modeAdvanced').getAttribute('aria-pressed')==='true'?'profi':'easy'});return;
   }
   if(target.id==='free')closePanel();
 });
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&panel){e.preventDefault();e.stopImmediatePropagation();closePanel();}},true);
 new MutationObserver(function(){if(!q('#rallyPage')){panel=null;return;}if(scheduled)return;scheduled=true;requestAnimationFrame(function(){scheduled=false;ensure();});}).observe(menu,{childList:true,subtree:true});
 ensure();
})();
