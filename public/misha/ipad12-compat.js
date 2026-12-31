(function(){
 if (!Array.prototype.at) Object.defineProperty(Array.prototype,'at',{value:function(i){i=Math.trunc(i)||0;if(i<0)i+=this.length;return i>=0&&i<this.length?this[i]:undefined;},configurable:true,writable:true});
 if(window.PointerEvent)return;
 var active={};
 function targetFor(el){return el && el.closest ? el.closest('canvas,#gas,#brake,#action'):null;}
 function dispatch(type,target,touch,original){var e=new MouseEvent(type,{bubbles:true,cancelable:true,clientX:touch.clientX,clientY:touch.clientY});Object.defineProperty(e,'pointerId',{value:touch.identifier+1});target.dispatchEvent(e);if(original.cancelable)original.preventDefault();}
 document.addEventListener('touchstart',function(e){for(var i=0;i<e.changedTouches.length;i++){var t=e.changedTouches[i],target=targetFor(t.target);if(target){active[t.identifier]=target;dispatch('pointerdown',target,t,e);}}},{passive:false});
 document.addEventListener('touchmove',function(e){for(var i=0;i<e.changedTouches.length;i++)if(active[e.changedTouches[i].identifier]&&e.cancelable)e.preventDefault();},{passive:false});
 function end(type,e){for(var i=0;i<e.changedTouches.length;i++){var t=e.changedTouches[i],target=active[t.identifier];if(target){dispatch(type,target,t,e);delete active[t.identifier];}}}
 document.addEventListener('touchend',function(e){end('pointerup',e);},{passive:false});document.addEventListener('touchcancel',function(e){end('pointercancel',e);},{passive:false});
})();
