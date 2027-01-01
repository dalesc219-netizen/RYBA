/* V8 original rally catalog. Sprite artwork is generated for this game, not licensed manufacturer CAD. */
(function(){
  var cars=[
    ['rally_impreza99','Subaru Impreza','Impreza','1999',1.80,'sedan','#164b9f'],
    ['rally_impreza04','Subaru Impreza','Impreza','2004',1.79,'sedan','#235ab8'],
    ['rally_impreza08','Subaru Impreza','Impreza','2008',1.80,'hatch','#2361bc'],
    ['rally_forester00','Subaru Forester','Forester','2000',1.74,'suv','#909c8c'],
    ['rally_forester04','Subaru Forester','Forester','2004',1.75,'suv','#c3a369'],
    ['rally_forester09','Subaru Forester','Forester','2009',1.80,'suv','#a7b3c9'],
    ['rally_outback99','Subaru Outback','Outback','1999',1.74,'wagon','#778c9c'],
    ['rally_outback05','Subaru Outback','Outback','2005',1.77,'wagon','#b5b4ac'],
    ['rally_outback10','Subaru Outback','Outback','2010',1.82,'wagon','#919baa'],
    ['rally_coolray','Geely Coolray','Geely','',1.80,'suv','#d4d7dc'],
    ['rally_jetour_t2','Jetour T2','Jetour','',2.01,'suv','#b0aba0'],
    ['rally_tank500','Tank 500','Tank','',1.93,'suv','#c0bbb2'],
    ['rally_mohave14','Kia Mohave','Kia','2014',1.92,'suv','#222329']
  ].map(function(a){return {id:a[0],label:a[1]+(a[3]?' '+a[3]:''),name:a[1],family:a[2],year:a[3],sprite:a[0],preview:'assets/'+a[0]+'_front.png',width:a[4],kind:a[5],color:a[6],defaultColor:a[6]};});
  var tracks=[
    ['snow','Снежный лес',5,'snow',570,'❄','Лёд и мягкие снежные заносы'],
    ['mud','Осенняя грязь',0,'mud',600,'🍂','Мокрая колея и грязь'],
    ['summer','Летний лес',6,'gravel',560,'☀','Сухая грунтовка и прыжки'],
    ['desert','Пустыня',4,'sand',650,'☀','Песок, пыль и дюны'],
    ['mountain','Горный перевал',2,'gravel',620,'▲','Виражи и каменистая дорога'],
    ['coast','Побережье',3,'gravel',590,'≈','Гравий и морская панорама']
  ].map(function(a){return{id:a[0],label:a[1],title:a[1],base:a[2],surface:a[3],distance:a[4],thumb:'assets/rally_'+a[0]+'_pano.png',icon:a[5],description:a[6]};});
  window.RallyCatalog={cars:cars,tracks:tracks,families:['Impreza','Forester','Outback','Geely','Jetour','Tank','Kia'],colors:['original','#24282d','#274c36','#3c63c4','#d1453c','#e4c95c','#f0f3f5','#9d93c8'],wheels:['classic','sport','black','rally'],tires:['road','gravel','winter'],lights:['standard','warm','white'],glass:['clear','light','dark']};
})();
/* Sprite customization. Same paint pipeline for garage, road and turn frames.
   Paint masks are generated for each original raster sprite; non-body pixels retain materials.
   Older Safari: all operations are standard Canvas 2D and ES5-compatible. */
(function(){
  var masks={}, registries={};
  function fileName(name,img){name=name||img&&img.src||'';return name.split('/').pop().split('?')[0].replace(/\.png$/,'');}
  function maskFor(name,cb){
    if(!name||name.indexOf('rally_')!==0)return null;
    var m=masks[name];
    if(!m){
      m=masks[name]={ready:false,failed:false,cbs:[]};
      if(cb)m.cbs.push(cb);
      var im=m.image=new Image();
      im.onload=function(){
        try{var ca=document.createElement('canvas');ca.width=im.naturalWidth;ca.height=im.naturalHeight;var x=ca.getContext('2d');x.drawImage(im,0,0);m.data=x.getImageData(0,0,ca.width,ca.height).data;m.w=ca.width;m.h=ca.height;m.ready=true;}catch(e){m.failed=true;}
        var callbacks=m.cbs.splice(0);callbacks.forEach(function(fn){try{fn();}catch(e){}});
      };
      im.onerror=function(){m.failed=true;m.cbs=[];};
      im.src='assets/'+name+'_mask.png';
    }else if(cb&&!m.ready&&!m.failed&&m.cbs.length<4)m.cbs.push(cb);
    return m.ready?m:null;
  }
  function clamp(x,a,b){return Math.max(a,Math.min(b,x));}
  function valid(c){return typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c);}
  function rgb(c){return[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];}
  function mix(a,b,t){return Math.round(a+(b-a)*t);}
  function paint(canvas,image,config,view,onReady){
    if(!canvas||!image)return canvas;
    var w=image.naturalWidth||image.width,h=image.naturalHeight||image.height;if(!w||!h)return canvas;
    config=config||{};var name=fileName(config.asset,image),m=maskFor(name,onReady),ctx=canvas.getContext('2d');
    canvas.width=w;canvas.height=h;ctx=canvas.getContext('2d');ctx.clearRect(0,0,w,h);ctx.drawImage(image,0,0,w,h);
    var useColor=valid(config.color),target=useColor?rgb(config.color):null,front=view==='front',glass=config.glass||'clear',wheels=config.wheels||'classic',tires=config.tires||'road',lights=config.lights||'standard';
    if(!useColor&&glass==='clear'&&wheels==='classic'&&tires==='road'&&lights==='standard')return canvas;
    try{
      var frame=ctx.getImageData(0,0,w,h),d=frame.data;
      // Original asset paint mask has grayscale weight; use it only at registered matching pixels.
      var md=m&&m.w===w&&m.h===h?m.data:null;
      for(var yy=0;yy<h;yy++)for(var xx=0;xx<w;xx++){
        var i=(yy*w+xx)*4;if(d[i+3]<8)continue;
        var r=d[i],g=d[i+1],b=d[i+2],Y=r*.2126+g*.7152+b*.0722,nx=xx/w,ny=yy/h,mx=Math.max(r,g,b),mn=Math.min(r,g,b),sat=mx-mn,weight=md?md[i]/255:((ny>.14&&ny<.86&&Y>24&&sat>23&&!(r>g*1.22&&r>b*1.32))?.78:0);
        // Keep glass and chrome out of body coloring. The mask is soft at specular highlights.
        if(useColor&&weight>.035){
           var f=clamp(.24+Y/128,.33,1.55),spec=Math.pow(clamp((Y-164)/91,0,1),2)*62;
           // Map shadows and highlights, not a flat hue overlay.
           for(var k=0;k<3;k++)d[i+k]=mix(d[i+k],clamp(target[k]*f+spec,0,255),weight*.94);
        }
        // Windshield/side windows: visibly change transmission in the upper cabin only; no windshield opacity below 35%.
        if(glass!=='clear'&&weight<.35&&ny>.08&&ny<.49&&nx>.08&&nx<.92&&Y>18&&Y<134&&sat<65){
           var win=(ny<.38?.72:.32)*(1-weight);
           if(glass==='dark'){d[i]=mix(d[i],r*.55,win);d[i+1]=mix(d[i+1],g*.62,win);d[i+2]=mix(d[i+2],b*.72+8,win);}
           else{d[i]=mix(d[i],r+32,win);d[i+1]=mix(d[i+1],g+40,win);d[i+2]=mix(d[i+2],b+51,win);}
        }
        // Rims: preserve the tire silhouette and rim design, vary material and finish of visible metal.
        var wheelZone=ny>.48&&(front?nx>.59:(nx<.28||nx>.72)), gold=r>g*1.10&&g>b*1.12&&Y>60,metal=sat<36&&Y>75&&Y<225;
        if(wheelZone&&weight<.35&&wheels!=='classic'&&(metal||gold)){
           var rc=wheels==='black'?[39,44,52]:wheels==='rally'?[205,148,50]:[216,225,230],sh=clamp(Y/145,.42,1.15),strength=gold?.84:.68;
           for(var k2=0;k2<3;k2++)d[i+k2]=mix(d[i+k2],clamp(rc[k2]*sh,0,255),strength);
        }
        if(wheelZone&&weight<.22&&Y<58&&sat<30&&ny>.62&&tires!=='road'){
           var grain=((xx*17+yy*13)%11)-5;
           var bump=tires==='winter'&&((xx+yy*2)%12<3)?20:tires==='gravel'?13:5;
           for(var k3=0;k3<3;k3++)d[i+k3]=clamp(d[i+k3]+bump+grain,0,255);
        }
        // Lamp tint is visual only: front white/yellow beam. Red rear lamp remains red.
        if(front&&lights!=='standard'&&weight<.25&&ny>.35&&ny<.76&&nx<.73&&Y>130&&sat<62){
           var lf=lights==='warm'?[255,224,151]:[225,244,255];
           for(var k4=0;k4<3;k4++)d[i+k4]=mix(d[i+k4],lf[k4],.38);
        }
      }
      ctx.putImageData(frame,0,0);
    }catch(e){/* Canvas stays valid if platform readback is unavailable. */}
    return canvas;
  }
  window.RallyPaint={paint:paint,key:function(name){var m=masks[fileName(name)];return m&&m.ready?1:0;},prepare:maskFor};
})();
