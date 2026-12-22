/* Overview intro: adds .rb-intro once per visit and counts KPI numbers up. Skipped for reduced motion. */
(function(){var mq=matchMedia('(prefers-reduced-motion: reduce)'),last=0;
function intro(root){var hero=root.querySelector('.overview-hero');if(!hero||hero.dataset.rb)return;hero.dataset.rb='1';
if(mq.matches||Date.now()-last<8000)return;last=Date.now();var page=hero.closest('.page')||root;page.classList.add('rb-intro');
page.querySelectorAll('.stat-value').forEach(function(el){var m=el.textContent.trim().match(/^(\d+)(%?)$/);if(!m)return;var n=+m[1],suf=m[2],t0=performance.now()+900,d=900;el.textContent='0'+suf;
(function f(t){var p=Math.min(1,Math.max(0,(t-t0)/d));el.textContent=Math.round(n*(1-Math.pow(1-p,3)))+suf;if(p<1)requestAnimationFrame(f)})(performance.now())});
setTimeout(function(){page.classList.remove('rb-intro')},3200)}
new MutationObserver(function(){var c=document.querySelector('.content');if(c)intro(c)}).observe(document.body,{childList:true,subtree:true})})();
