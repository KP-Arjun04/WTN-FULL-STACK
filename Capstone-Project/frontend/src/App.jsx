import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowDownRight, ArrowRight, ArrowUpRight, BadgeCheck, Bell, Check, Clock3, Filter, Heart, Leaf, Menu, Minus, Plus, Search, ShoppingBag, Sprout, Store, Truck, UserRound, Warehouse, X } from 'lucide-react';
import { AccountDialog, Dialog, Workspace, categories } from './Workspace';
import { Checkout } from './Checkout';
import { getSession, saveSession, request } from './api';
import { productImage } from './produceImages';
import { readRoute, routeFor, workspaceTabs } from './routes';
import { LegalPage, legalLinks } from './LegalPages';
import './workspace.css';

const image=(id)=>'/produce/'+(id==='photo-1592982537447-7440770cbfc9'?'farm':'fields')+'.jpg';
const money=n=>Number(n||0).toLocaleString('en-IN',{maximumFractionDigits:2});
function mapProduct(p) {
  return {...p,farmer:p.farmer_name||'Farm grower',tag:p.organic?'Organic':'From the farm'};
}
function readSaved() { try {return JSON.parse(localStorage.getItem('fieldmarket.saved')||'[]')} catch {return []} }

export default function App() {
  const location=useLocation(), routerNavigate=useNavigate();
  const {view,tab:workspaceTab}=readRoute(location.pathname);
  const [products,setProducts]=useState([]),[online,setOnline]=useState(null),[session,setSession]=useState(getSession);
  const [account,setAccount]=useState(null);
  const [category,setCategory]=useState('Everything'),[query,setQuery]=useState(''),[cart,setCart]=useState({});
  const [saved,setSaved]=useState(readSaved),[filters,setFilters]=useState(false),[filter,setFilter]=useState({max:'',organic:false});
  const [drawer,setDrawer]=useState(false),[checkout,setCheckout]=useState(false),[placed,setPlaced]=useState(null);
  const [toast,setToast]=useState(''),[menu,setMenu]=useState(false);
  const [bulk,setBulk]=useState({});
  const farmer=session?.user.role==='FARMER', business=['RETAILER','WHOLESALER'].includes(session?.user.role);
  const refresh=useCallback(()=>request('/products').then(rows=>{setProducts(rows.map(mapProduct));setOnline(true)}).catch(()=>setOnline(false)),[]);
  useEffect(()=>{refresh()},[refresh]);
  useEffect(()=>{
    if(view==='not-found') {routerNavigate('/',{replace:true});return;}
    if(view!=='workspace') return;
    if(!session) {
      setAccount({mode:'login',destination:'workspace',tab:workspaceTab});
      routerNavigate('/',{replace:true});return;
    }
    if(workspaceTab && !workspaceTabs(session.user.role).includes(workspaceTab))
      routerNavigate('/workspace',{replace:true});
  },[view,workspaceTab,session,routerNavigate]);
  useEffect(()=>{
    if(!session?.token) return;
    const token=session.token;
    request('/me').catch(error=>{
      if([401,404].includes(error.status) && getSession()?.token===token) {
        saveSession(null); setSession(null); routerNavigate('/',{replace:true});
        setCart({}); setSaved([]);
      }
    });
  },[session?.token,routerNavigate]);
  useEffect(()=>{localStorage.setItem('fieldmarket.saved',JSON.stringify(saved))},[saved]);
  useEffect(()=>{if(!toast)return; const t=setTimeout(()=>setToast(''),2300);return()=>clearTimeout(t)},[toast]);
  const visible=useMemo(()=>products.filter(p=>
    (category==='Everything'||category==='Saved'&&saved.includes(p.id)||p.category===category) &&
    (p.name+' '+p.farmer+' '+p.category).toLowerCase().includes(query.toLowerCase()) &&
    (!filter.max||Number(p.price)<=Number(filter.max)) && (!filter.organic||p.organic)
  ),[products,category,query,saved,filter]);
  const count=Object.values(cart).reduce((a,b)=>a+b,0);
  const total=Object.entries(cart).reduce((n,[id,q])=>n+(products.find(p=>String(p.id)===id)?.price||0)*q,0);
  function navigate(next,tab=null) {routerNavigate(routeFor(next,tab));setMenu(false);window.scrollTo({top:0,behavior:'smooth'});}
  function openWorkspace(tab=null) {
    if(!session) setAccount({mode:'login',destination:'workspace',tab});
    else navigate('workspace',tab);
    setMenu(false);
  }
  function login(s) {
    saveSession(s);setSession(s);
    const dest=account;setAccount(null);
    if(dest?.resume) {if(s.user.role==='FARMER'){setToast('Use a buyer account to place an order.');return;}setCheckout(true);setDrawer(false);}
    else {
      const allowed=workspaceTabs(s.user.role);
      navigate('workspace',allowed.includes(dest?.tab)?dest.tab:null);
    }
  }
  function updateUser(user) {const s={...session,user};saveSession(s);setSession(s);}
  function logout() {saveSession(null);setSession(null);navigate('shop');setToast('Signed out');}
  function add(p,n=1) {
    if(!p || !Number.isInteger(n) || n<1 || (cart[p.id]||0)+n>p.stock){setToast('Choose a quantity within available stock.');return;}
    setCart(c=>({...c,[p.id]:(c[p.id]||0)+n}));setToast(n+' '+p.unit+' of '+p.name+' added to your bag');
  }
  function quickAdd(id,n) {
    const p=products.find(x=>String(x.id)===String(id));
    if(!p || (cart[id]||0)+n>p.stock || !Number.isInteger(n)||n<1){setToast('Choose a quantity within available stock.');return;}
    add(p,n);setDrawer(true);
  }
  function home() {navigate(session?'workspace':'shop');}
  function register(role,tab=null) {setAccount({mode:'register',role,destination:'workspace',tab});setMenu(false);}
  function quantity(id,delta) {
    const p=products.find(x=>String(x.id)===String(id));
    if(delta>0 && (cart[id]||0)>=(p?.stock||0)){setToast('No more stock available.');return;}
    setCart(c=>{const n={...c};const q=(n[id]||0)+delta;if(q<=0)delete n[id];else n[id]=q;return n;});
  }
  function setQuantity(id,value) {
    const p=products.find(x=>String(x.id)===String(id));
    const q=Number(value);
    if(Number.isInteger(q)&&q>=1&&q<=(p?.stock||0)) setCart(c=>({...c,[id]:q}));
  }
  function startCheckout() {
    if(!session){setAccount({mode:'login',resume:true});return;}
    if(session.user.role==='FARMER'){setToast('Sign in with a buyer account to order.');return;}
    if(!online){setToast('Start the API to place an order.');return;}
    setCheckout(true);setDrawer(false);
  }
  function toggleSave(id) {setSaved(s=>s.includes(id)?s.filter(x=>x!==id):[...s,id]);}
  return <div className="app-shell" data-role={session?.user.role||'PUBLIC'}>
    <div className="announcement"><span>GOOD FOOD, GROWN CLOSE TO HOME</span><span className="announce-note"><Leaf size={13}/> Small farms. Honest prices. <ArrowRight size={14}/></span></div>
    <header className="header">
      <a className="brand" href="#top" onClick={e=>{e.preventDefault();home()}}><span className="brand-mark"><Sprout size={23}/></span><span>field<span className="brand-light">market</span><small>THE LOCAL HARVEST</small></span></a>
      <nav className={menu?'nav nav-open':'nav'}>
        {farmer?<><button className={'nav-link '+(view==='workspace'&&!workspaceTab?'active':'')} onClick={()=>openWorkspace('dashboard')}>Farm dashboard</button>
          <button className="nav-link" onClick={()=>openWorkspace('listings')}>My produce</button><button className="nav-link" onClick={()=>openWorkspace('orders')}>Incoming orders</button></>:
          session?<><button className="nav-link" onClick={()=>navigate('shop')}>{business?'Source produce':'Shop produce'}</button>
          <button className="nav-link" onClick={()=>openWorkspace('orders')}>My orders</button><button className="nav-link" onClick={()=>openWorkspace('notifications')}>Notifications</button></>:
          <><button className={view==='shop'?'nav-link active':'nav-link'} onClick={()=>navigate('shop')}>Shop produce</button>
          <button className="nav-link" onClick={()=>navigate('grower')}>For farmers</button>
          <button className="nav-link" onClick={()=>navigate('buyers')}>For businesses</button></>}
      </nav>
      <div className="header-actions">
        {session&&<span className="header-role">{session.user.role.toLowerCase()}</span>}
        <button className="account-btn" onClick={()=>openWorkspace()}><UserRound size={17}/> <span>{session?session.user.name.split(' ')[0]:'Sign in'}</span></button>
        {!farmer&&<button className="bag-btn" onClick={()=>setDrawer(true)}><ShoppingBag size={18}/><span>Bag</span>{count>0&&<i>{count}</i>}</button>}
        <button className="mobile-toggle" onClick={()=>setMenu(!menu)} aria-label="Menu">{menu?<X/>:<Menu/>}</button>
      </div>
    </header>
    {view==='shop'&&<>
      {session?<section className="buyer-catalog-banner"><div className="eyebrow"><span className="eyebrow-line"/> {business?'BUSINESS CATALOG':'CUSTOMER MARKET'}</div>
        <h1>{business?'Source produce':'Shop fresh produce'}</h1><p>{business?'Compare farm listings and add quantities for your next purchase.':'Browse seasonal produce directly from farmers.'}</p>
        <button className="small-action" onClick={()=>openWorkspace('orders')}><Truck size={15}/> Track my orders</button></section>:<>
      <section className="hero" id="top">
        <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line"/> THE FIELDMARKET HARVEST</div>
          <h1>Fresh produce.<br/><em>Direct from farms.</em></h1><p>Discover seasonal crops, compare grower listings and order fresh produce directly from farmers.</p>
          <div className="hero-actions"><a href="#market" className="hero-cta">Explore produce <ArrowDownRight size={17}/></a>
            <button className="hero-secondary" onClick={()=>register('FARMER','dashboard')}>List produce <ArrowRight size={15}/></button></div>
          <div className="hero-proof"><div className="avatar-stack"><span>R</span><span>M</span><span>A</span><span>+</span></div><div><b>From farm to your table</b><small>buying direct from local farms</small></div></div>
        </div>
        <div className="hero-photo"><img alt="Green agricultural fields" src={image('photo-1500382017468-9049fed747ef',1500)}/><div className="photo-tint"/>
          <div className="hero-caption"><span className="caption-kicker">FROM THE FIELD</span><b>Seasonal harvest</b><span>Produce from independent growers</span><span className="caption-stamp"><Sprout size={17}/></span></div>
        </div>
      </section>
      <div className="trust-strip"><div><Sprout/><span><b>Grown with care</b><small>Know your grower</small></span></div><div><Truck/><span><b>Direct from farms</b><small>Track your delivery</small></span></div><div><BadgeCheck/><span><b>Fair farm pricing</b><small>Farmers set the price</small></span></div><div><Heart/><span><b>Seasonal produce</b><small>Small farms, big flavour</small></span></div></div>
      <RoleEntry onRegister={register} onFarmer={()=>navigate('grower')} onBusiness={()=>navigate('buyers')}/></>}
      <main id="market" className="market">
        <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> THE MARKET, RIGHT NOW</div><h2>Picked for <em>this week.</em></h2><p>Browse produce directly from participating farms.</p></div>
          <div className="harvest-date"><span className="date-icon"><Leaf size={17}/></span><span><small>MARKET CATALOG</small><b>{products.length} listings</b></span><ArrowUpRight size={16}/></div></div>
        {online===false&&<div className="offline-note">The marketplace is temporarily unavailable. Please try again when the API is running.</div>}
        {online===true&&products.length===0&&<div className="desk-empty">No produce has been listed yet. Farmers can register and add their first crop.</div>}
        <div className="market-controls"><div className="category-tabs">
          {['Everything',...categories.filter(c=>c!=='Other'),'Saved'].map(c=><button key={c} onClick={()=>setCategory(c)} className={category===c?'cat active':'cat'}>{c}</button>)}
        </div><label className="search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find produce or farms..." aria-label="Search produce"/></label>
          <button className="filter-btn" onClick={()=>setFilters(!filters)} aria-expanded={filters}><Filter size={16}/> Filter</button></div>
        {filters&&<div className="filter-panel"><label>Maximum price (₹)<input type="number" min="0" value={filter.max} onChange={e=>setFilter(f=>({...f,max:e.target.value}))} placeholder="Any price"/></label>
          <label className="check-label"><input type="checkbox" checked={filter.organic} onChange={e=>setFilter(f=>({...f,organic:e.target.checked}))}/> Organic only</label>
          <button className="small-action" onClick={()=>setFilter({max:'',organic:false})}>Clear filters</button></div>}
        <div className="product-grid">{visible.map((p,i)=><article className="product-card" key={p.id}>
          <button className={'heart-btn '+(saved.includes(p.id)?'is-saved':'')} aria-label={saved.includes(p.id)?'Remove saved item':'Save item'} onClick={()=>toggleSave(p.id)}><Heart size={17} fill={saved.includes(p.id)?'currentColor':'none'}/></button>
          <div className="product-image"><img alt={p.name} src={productImage(p)} loading={i>3?'lazy':'eager'}/><span className="product-tag"><span/> {p.tag}</span><span className="image-number">{String(i+1).padStart(2,'0')}</span></div>
          <div className="product-meta"><span><Leaf size={12}/>{p.category}</span><span>{p.stock} {p.unit} left</span></div><h3>{p.name}</h3><div className="farmer-line">by <b>{p.farmer}</b></div>
          <div className="product-bottom"><div><b>₹{money(p.price)}</b><span> / {p.unit}</span></div>{business?
            <div className="bulk-card"><input aria-label={'Quantity of '+p.name} type="number" min="1" max={p.stock} value={bulk[p.id]??Math.min(p.stock,session.user.role==='WHOLESALER'?50:10)} onChange={e=>setBulk(b=>({...b,[p.id]:Number(e.target.value)}))}/>
              <button className="add-btn" disabled={!p.stock} onClick={()=>add(p,bulk[p.id]??Math.min(p.stock,session.user.role==='WHOLESALER'?50:10))}><Plus size={14}/> Add</button></div>:
            <button className={'add-btn '+(cart[p.id]?'added':'')} disabled={!p.stock} onClick={()=>add(p)}>{cart[p.id]?<><Check size={15}/> Added · {cart[p.id]}</>:<><Plus size={15}/> {p.stock?'Add to bag':'Sold out'}</>}</button>}</div>
        </article>)}</div>
        {!visible.length&&<div className="empty-results"><Search size={25}/><b>No matching produce.</b><button onClick={()=>{setQuery('');setCategory('Everything');setFilter({max:'',organic:false})}}>Show all produce</button></div>}
        <section className="farmer-note"><div className="note-image"><img alt="Farm crops" src={image('photo-1592982537447-7440770cbfc9',900)}/><div className="note-pin"><Sprout size={17}/><span>From the field</span></div></div>
          <div className="note-copy"><div className="eyebrow"><span className="eyebrow-line"/> A NOTE FROM THE FIELD</div><h2>“It’s better when<br/>you know <em>who grew it.”</em></h2>
          <p>Explore the farms behind your basket and buy directly from the people who grow your food.</p><button className="small-action" onClick={()=>navigate('story')}>Meet our farms <ArrowRight size={15}/></button></div></section>
      </main>
    </>}
    {view==='story'&&<main className="alt-page story-page"><div className="eyebrow"><span className="eyebrow-line"/> A SHORTER WAY HOME</div><h1>From the soil<br/>to your <em>table.</em></h1>
      <p>Fieldmarket connects independent growers with customers, retailers and wholesalers.</p><div className="story-card"><img alt="Fields" src={image('photo-1500382017468-9049fed747ef',1400)}/><div><span>GROWN NEARBY</span><h2>Good food travels<br/>a shorter road.</h2></div></div>
      <button className="hero-cta" onClick={()=>navigate('shop')}>Explore produce <ArrowRight size={16}/></button></main>}
    {view==='grower'&&<main className="alt-page"><div className="eyebrow"><span className="eyebrow-line"/> FOR THE PEOPLE WHO GROW</div><h1>Your farm.<br/><em>Your terms.</em></h1>
      <p>List your harvest, set your prices, manage stock and track sales from your grower workspace.</p>
      <button className="hero-cta" onClick={()=>setAccount({mode:'register',role:'FARMER',destination:'workspace',tab:'dashboard'})}>Register as a farmer <ArrowRight size={17}/></button>
      <div className="farmer-preview"><img alt="Farmland" src={image('photo-1500382017468-9049fed747ef',1400)}/></div></main>}
    {view==='buyers'&&<main className="alt-page"><div className="eyebrow"><span className="eyebrow-line"/> BUSINESS BUYING</div><h1>Source by<br/><em>the case.</em></h1>
      <p>Retailers and wholesalers can order in bulk directly from farms and track every delivery.</p>
      <div className="hero-actions"><button className="hero-cta" onClick={()=>register('RETAILER')}>Register as retailer <ArrowRight size={16}/></button>
      <button className="hero-secondary" onClick={()=>register('WHOLESALER')}>Register as wholesaler <ArrowRight size={16}/></button></div></main>}
    {legalLinks.some(link=>link.key===view)&&<LegalPage page={view}/>}
    {view==='workspace'&&session&&<Workspace key={session.user.id} session={session} initialTab={workspaceTab} onTabChange={tab=>navigate('workspace',tab)} onUser={updateUser} onLogout={logout} onChanged={refresh}
      onBrowse={()=>navigate('shop')} onQuickAdd={quickAdd}/>}
    <footer className="footer"><Link className="brand footer-brand" to="/"><span className="brand-mark"><Sprout size={23}/></span><span>field<span className="brand-light">market</span><small>THE LOCAL HARVEST</small></span></Link>
      <nav className="footer-legal" aria-label="Legal information">{legalLinks.map(link=><Link key={link.key} to={link.path}>{link.title}</Link>)}</nav>
      <span>© {new Date().getFullYear()} Fieldmarket</span></footer>
    {drawer&&<><div className="scrim" onClick={()=>setDrawer(false)}/><aside className="cart-drawer"><div className="drawer-head"><div><small>YOUR BASKET</small><h2>A little <em>goodness.</em></h2></div>
      <button className="icon-btn" onClick={()=>setDrawer(false)} aria-label="Close"><X/></button></div>
      {!count?<div className="cart-empty"><ShoppingBag/><b>Your basket is empty.</b><p>Pick a few things from the market.</p><button onClick={()=>setDrawer(false)}>Back to the market <ArrowRight size={15}/></button></div>:
      <><div className="cart-list">{Object.entries(cart).map(([id,q])=>{const p=products.find(x=>String(x.id)===id);if(!p)return null;return <div className="cart-row" key={id}>
        <img alt="" src={productImage(p)}/><div className="cart-item-info"><b>{p.name}</b><small>{p.farmer} · ₹{p.price}/{p.unit}</small><div className="qty">
          <button onClick={()=>quantity(id,-1)} aria-label="Decrease"><Minus size={13}/></button><input aria-label={'Quantity of '+p.name} type="number" min="1" max={p.stock} value={q} onFocus={e=>e.target.select()} onChange={e=>setQuantity(id,e.target.value)}/><button onClick={()=>quantity(id,1)} aria-label="Increase"><Plus size={13}/></button></div></div><b className="line-price">₹{money(q*p.price)}</b></div>})}</div>
        <div className="cart-footer"><div className="total-line"><span>Subtotal</span><b>₹{money(total)}</b></div><button className="checkout-btn" onClick={startCheckout}>Continue to checkout <ArrowRight size={17}/></button></div></>}
    </aside></>}
    {account&&<AccountDialog onClose={()=>setAccount(null)} onSession={login} initialRole={account.role} initialMode={account.mode}/>}
    {checkout&&session&&<Checkout cart={cart} products={products} user={session.user} onClose={()=>setCheckout(false)} onCreated={()=>{setCart({});refresh()}}
      onPaid={id=>{setCheckout(false);setPlaced(id);refresh()}}/>}
    {placed&&<Dialog title="Order confirmed" onClose={()=>setPlaced(null)}><span className="success-check"><Check size={24}/></span>
      <div className="eyebrow">ORDER CONFIRMED</div><h2 className="dialog-title">Your harvest is booked.</h2><p className="dialog-sub">Order {placed} is ready to track in your account.</p>
      <button className="checkout-btn" onClick={()=>{setPlaced(null);openWorkspace('orders')}}><Clock3 size={16}/> Track order</button></Dialog>}
    {toast&&<div className="toast"><Check size={16}/>{toast}</div>}
  </div>;
}

function RoleEntry({onRegister,onFarmer,onBusiness}) {
  const roles=[['FARMER','Farmer','List crops, set prices and manage stock.',Sprout],
    ['CUSTOMER','Customer','Shop fresh produce for your kitchen.',ShoppingBag],
    ['RETAILER','Retailer','Buy produce for your shop in larger quantities.',Store],
    ['WHOLESALER','Wholesaler','Source bulk harvests and track purchases.',Warehouse]];
  return <section className="role-entry"><div className="eyebrow"><span className="eyebrow-line"/> JOIN FIELDMARKET</div>
    <h2>Choose your workspace</h2><div className="role-cards">{roles.map(([role,title,description,Icon])=><button className="role-card" data-role={role} key={role}
      onClick={()=>onRegister(role,role==='FARMER'?'dashboard':'overview')}><span><Icon size={22}/></span><b>{title}</b><small>{description}</small>
      <strong>Register <ArrowRight size={15}/></strong></button>)}</div>
  </section>;
}
