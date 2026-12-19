// Runs in <head> before anything paints. Saved choice wins, otherwise follow the device.
export const themeScript = `(function(){
var d=document.documentElement,q=matchMedia('(prefers-color-scheme: dark)');
function paint(m){var k=m==='dark'||(m!=='light'&&q.matches);d.classList.toggle('dark',k);d.classList.toggle('light',!k);d.dataset.theme=k?'dark':'light';d.dataset.mode=m;}
function saved(){try{return localStorage.getItem('drlee-mode')||'system'}catch(e){return 'system'}}
window.setMode=function(m){try{localStorage.setItem('drlee-mode',m)}catch(e){}paint(m);dispatchEvent(new Event('modechange'));};
paint(saved());
q.addEventListener('change',function(){paint(d.dataset.mode);});
})();`;
