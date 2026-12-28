const pages = { shop:'/market', grower:'/farmers', buyers:'/business', story:'/story', workspace:'/workspace',
  terms:'/terms', privacy:'/privacy', refunds:'/orders-and-refunds' };
const publicPages = { '/':'shop', '/market':'shop', '/farmers':'grower', '/business':'buyers', '/story':'story',
  '/terms':'terms', '/privacy':'privacy', '/orders-and-refunds':'refunds' };

export function routeFor(page, tab = null) {
  const base=pages[page] || '/';
  return page==='workspace' && tab ? base+'/'+encodeURIComponent(tab) : base;
}

export function readRoute(pathname) {
  const path=pathname.replace(/\/+$/, '') || '/';
  if(publicPages[path]) return {view:publicPages[path],tab:null};
  const match=path.match(/^\/workspace(?:\/([a-z-]+))?$/);
  if(match) return {view:'workspace',tab:match[1]||null};
  return {view:'not-found',tab:null};
}

export function workspaceTabs(role) {
  return role==='FARMER' ? ['dashboard','listings','orders','notifications','profile']
    : ['overview','orders','notifications','profile',...(['RETAILER','WHOLESALER'].includes(role)?['sourcing']:[])];
}
