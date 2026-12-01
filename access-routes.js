/* Region anchors and language links work with static files, without fetching data. */
(()=>{
 const update=()=>{
  const hash=/^#(?:access-(?:tokyo|west|airports)|[a-z]+-[a-z]+)$/.test(location.hash)?location.hash:'';
  document.querySelectorAll('.language-menu a[data-locale]').forEach(a=>{
   const url=new URL(a.href,location.href);url.hash=hash;a.setAttribute('href',url.pathname.split('/').pop()+url.search+url.hash);
  });
 };
 update();addEventListener('hashchange',update);
})();
