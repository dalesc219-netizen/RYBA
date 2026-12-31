/* Fit into the actually visible Safari viewport, including iOS 12 landscape. */
(function(){
'use strict';
var game=document.getElementById('game'),root=document.documentElement;
if(!game||!root)return;
function positiveMin(a,b){return a>0&&b>0?Math.min(a,b):a>0?a:b;}
function fit(){
 var vw=positiveMin(window.innerWidth||0,root.clientWidth||0),vh=positiveMin(window.innerHeight||0,root.clientHeight||0);
 var vv=window.visualViewport;
 if(vv){vw=positiveMin(vw,vv.width||0);vh=positiveMin(vh,vv.height||0);}
 if(!(vw>0&&vh>0))return;
 var w=Math.floor(Math.min(vw,vh*16/9)),h=Math.floor(w*9/16);
 game.style.position='fixed';game.style.width=w+'px';game.style.height=h+'px';game.style.maxWidth='none';game.style.maxHeight='none';
 game.style.left=Math.floor((vw-w)/2+(vv?vv.offsetLeft||0:0))+'px';game.style.top=Math.floor((vh-h)/2+(vv?vv.offsetTop||0:0))+'px';game.style.margin='0';
}
function refit(){fit();setTimeout(fit,80);setTimeout(fit,300);setTimeout(fit,800);}
window.addEventListener('resize',refit);window.addEventListener('orientationchange',refit);window.addEventListener('pageshow',refit);
if(window.visualViewport&&window.visualViewport.addEventListener){window.visualViewport.addEventListener('resize',fit);}
if(document.addEventListener){document.addEventListener('fullscreenchange',refit);document.addEventListener('webkitfullscreenchange',refit);}
fit();
})();
