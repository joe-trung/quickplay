(function(){
 const result=[], seen=new Set();
 const clean=s=>(s||'').replace(/\s+/g,' ').trim();
 for(const a of document.querySelectorAll('a[href], [data-href], [data-url]')){
  if(result.length>=250)break;
  try{
   const raw=a.getAttribute('href')||a.dataset.href||a.dataset.url;
   if(!raw||raw[0]==='#')continue;
   const u=new URL(raw,document.baseURI);
   if(u.protocol!=='https:'||u.username||u.password||u.href.length>2048||seen.has(u.href))continue;
   const card=a.closest('.match-item,.match-card,[data-match-id],.match,article.match,li.fixture');
   const route=/\/(truc-tiep|xem-truc-tiep|xem-bong-da|live|watch|player|video|match|game|room|livestream|play)(\/|\?|[-_])[^/]|-vs-|[?&](roomid|matchid|liveid)=/i.test(u.pathname+u.search);
   if(!route&&!a.matches('.link-match')&&!(card&&u.host===location.host))continue;
   if(/register|dang-ky|casino|affiliate|\/bet\b|\/login/i.test(u.pathname))continue;
   if(!route&&u.host!==location.host)continue;
   let teams=card?Array.from(card.querySelectorAll('.name-team,.team-name,.match-card__team-name')).map(el=>clean(el.textContent)).filter(Boolean):[];
   let text=clean(a.textContent||a.title||a.getAttribute('aria-label'));
   let label=teams.length>=2?teams.slice(0,2).join(' vs '):clean(card&&card.textContent)||text;
   if(!label||label.length<5||/^(live|watch|xem ngay|xem trực tiếp|play)$/i.test(label))label=decodeURIComponent(u.pathname.split('/').filter(Boolean).pop()||u.host).replace(/-/g,' ');
   let time=card&&card.querySelector('.match-item__time,time,.match-card__time');
   if(time&&teams.length>=2)label=clean(time.textContent)+'  ·  '+label;
   if(u.searchParams.has('houseId')&&text)label+=' · '+text;
   result.push([label.slice(0,155),u.href]);seen.add(u.href);
  }catch(ignore){}
 }
 return result
})()
