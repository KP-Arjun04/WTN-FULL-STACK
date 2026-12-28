import React, { useCallback, useEffect, useState } from 'react';
import { ArrowRight, BarChart3, Bell, Check, Download, Edit3, LayoutDashboard, LogOut, Package, Plus, ShoppingBasket, Sprout, Store, Truck, UserRound, Warehouse, X } from 'lucide-react';
import { request, send, downloadReport, payForOrder } from './api';
import { productImage } from './produceImages';

export const categories = ['Rice', 'Wheat', 'Vegetables', 'Fruits', 'Grains', 'Pulses', 'Other'];
const formatMoney = n => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const label = s => (s || '').toLowerCase().replaceAll('_', ' ').replace(/^./, c => c.toUpperCase());
const dateString = d => [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
const errorText = e => e?.message || 'Something went wrong. Please try again.';

export function Dialog({ children, onClose, title, role }) {
  useEffect(() => {
    const handle = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  }, [onClose]);
  return <div className="dialog-backdrop" onMouseDown={onClose}>
    <section className="dialog-card" data-role={role} role="dialog" aria-modal="true" aria-label={title} onMouseDown={e=>e.stopPropagation()}>
      <button className="icon-btn dialog-close" onClick={onClose} aria-label="Close"><X size={18}/></button>
      {children}
    </section>
  </div>;
}

export function AccountDialog({ onClose, onSession, initialRole = 'CUSTOMER', initialMode = 'login' }) {
  const [mode,setMode]=useState(initialMode), [role,setRole]=useState(initialRole);
  const [busy,setBusy]=useState(false), [error,setError]=useState('');
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('');
    const data=Object.fromEntries(new FormData(e.currentTarget));
    try { const session=await send('/auth/'+(mode==='login'?'login':'register'),'POST',
      { ...data, role, ...(mode==='register'?{termsVersion:'1.0'}:{}) }); onSession(session); }
    catch(e) { setError(errorText(e)); } finally { setBusy(false); }
  }
  return <Dialog onClose={onClose} title="Account access" role={mode==='register'?role:'PUBLIC'}>
    <div className="eyebrow"><span className="eyebrow-line"/> FIELD MARKET ACCOUNT</div>
    <h2 className="dialog-title">{mode==='login'?'Welcome back.':'Join the market.'}</h2>
    <p className="dialog-sub">{mode==='login'?'Sign in to manage your orders or farm.':'Create an account to buy produce or list your harvest.'}</p>
    <div className="switch-tabs">{['login','register'].map(m=><button key={m} className={mode===m?'selected':''} onClick={()=>{setMode(m);setError('')}}>{m==='login'?'Sign in':'Register'}</button>)}</div>
    <form className="workspace-form" onSubmit={submit}>
      {mode==='register'&&<>
        <label>Account type<select value={role} onChange={e=>setRole(e.target.value)}>
          <option value="CUSTOMER">Customer</option><option value="FARMER">Farmer</option>
          <option value="RETAILER">Retailer</option><option value="WHOLESALER">Wholesaler</option>
        </select></label>
        <label>{role==='FARMER'?'Farmer or farm name':'Full name'}<input name="name" required maxLength={120} autoComplete="name"/></label>
      </>}
      <label>Email address<input name="email" type="email" required autoComplete="email"/></label>
      <label>Password<input name="password" type="password" required minLength={8} maxLength={72} autoComplete={mode==='login'?'current-password':'new-password'}/></label>
      {mode==='register'&&<label className="check-label legal-check"><input type="checkbox" required/>
        <span>I agree to the <a href="/terms" target="_blank" rel="noopener noreferrer">Terms of Service</a> and have read the <a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy Notice</a>.</span></label>}
      {error&&<div className="form-error" role="alert">{error}</div>}
      <button className="checkout-btn" disabled={busy}>{busy?'Please wait…':mode==='login'?'Sign in':'Create account'} <ArrowRight size={16}/></button>
    </form>
  </Dialog>;
}

function ListingEditor({ listing, onClose, onSaved }) {
  const [error,setError]=useState(''), [busy,setBusy]=useState(false);
  const [category,setCategory]=useState(categories.includes(listing?.category)?listing.category:'Rice');
  const [name,setName]=useState(listing?.name||''),[imageData,setImageData]=useState(undefined);
  const [photoLoading,setPhotoLoading]=useState(false);
  async function selectPhoto(e) {
    const file=e.target.files?.[0];
    if(!file) return;
    setError('');
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>2097152) {
      setError('Choose a JPEG, PNG or WebP photo under 2 MB.'); e.target.value=''; return;
    }
    setPhotoLoading(true);
    try {
      const data=await new Promise((resolve,reject)=>{
        const reader=new FileReader(); reader.onload=()=>resolve(reader.result);
        reader.onerror=()=>reject(new Error('Could not read the photo.')); reader.readAsDataURL(file);
      });
      setImageData(data);
    } catch(e) {setError(errorText(e));} finally {setPhotoLoading(false);}
  }
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('');
    const f=new FormData(e.currentTarget);
    const body={name:f.get('name'),category:f.get('category'),price:Number(f.get('price')),unit:f.get('unit'),
      stock:Number(f.get('stock')),organic:f.get('organic')==='on',active:f.get('active')==='on',expectedStock:listing?.stock,imageData};
    try { await send(listing?'/products/'+listing.id:'/products',listing?'PATCH':'POST',body); onSaved(); }
    catch(e) { setError(errorText(e)); } finally { setBusy(false); }
  }
  return <Dialog onClose={onClose} title="Product listing">
    <div className="eyebrow"><span className="eyebrow-line"/> FARM INVENTORY</div>
    <h2 className="dialog-title">{listing?'Edit listing':'List produce'}</h2>
    <p className="dialog-sub">Choose a crop category, then enter the price and available stock.</p>
    <form className="workspace-form" onSubmit={submit}>
      <fieldset className="crop-picker"><legend>Crop category</legend><input type="hidden" name="category" value={category}/>
        <div>{categories.map(c=><button type="button" key={c} className={category===c?'selected':''} onClick={()=>setCategory(c)}>{c}</button>)}</div>
      </fieldset>
      <label>Product name<input name="name" required maxLength={180} value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Robusta bananas"/></label>
      <div className="listing-photo">
        <img alt="Listing image preview" src={productImage({name,category,id:listing?.id,hasImage:listing?.hasImage&&listing?.active,imageData})}/>
        <div><b>Product image</b><small>{imageData || (imageData===undefined&&listing?.hasImage)?'Your uploaded photo':'Automatic image preview'}</small>
          <label className="photo-upload">Upload a photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={selectPhoto}/></label>
          {(imageData || (imageData===undefined&&listing?.hasImage))&&<button type="button" className="photo-reset" onClick={()=>setImageData('')}>Use automatic image</button>}
          <small>JPEG, PNG or WebP · up to 2 MB</small></div>
      </div>
      <label>Unit<select name="unit" defaultValue={listing?.unit||'kg'}>{['kg','quintal','bunch','piece','dozen'].map(c=><option key={c}>{c}</option>)}</select></label>
      <div className="form-grid"><label>Price per unit (₹)<input name="price" type="number" min="0.01" max="99999999.99" step="0.01" required defaultValue={listing?.price}/></label>
      <label>Available stock<input name="stock" type="number" min="0" max="1000000" step="1" required defaultValue={listing?.stock ?? 0}/></label></div>
      <label className="check-label"><input type="checkbox" name="organic" defaultChecked={listing?.organic===true}/> Organic produce</label>
      <label className="check-label"><input type="checkbox" name="active" defaultChecked={listing?listing.active:true}/> Visible in marketplace</label>
      {error&&<div className="form-error">{error}</div>}
      <button className="checkout-btn" disabled={busy||photoLoading}>{busy?'Saving…':'Save listing'} <Check size={16}/></button>
    </form>
  </Dialog>;
}

function Profile({ user, onUser }) {
  const [error,setError]=useState(''), [saved,setSaved]=useState(false);
  async function submit(e) {
    e.preventDefault(); setError(''); setSaved(false);
    try { onUser(await send('/me','PATCH',Object.fromEntries(new FormData(e.currentTarget)))); setSaved(true); }
    catch(e) { setError(errorText(e)); }
  }
  return <section className="desk-panel"><h2>Profile details</h2><p>Manage the details associated with your account.</p>
    <form className="workspace-form profile-form" onSubmit={submit} key={user.id}>
      <label>Name<input name="name" defaultValue={user.name} required maxLength={120}/></label>
      <label>Email<input value={user.email} disabled/></label>
      {user.role==='FARMER'&&<label>About your farm<textarea name="bio" rows="4" maxLength={1000} defaultValue={user.bio||''}/></label>}
      {error&&<div className="form-error">{error}</div>}{saved&&<div className="form-success">Profile saved.</div>}
      <button className="checkout-btn">Save profile <Check size={16}/></button>
    </form>
  </section>;
}

function Inventory({ onChanged }) {
  const [rows,setRows]=useState([]), [error,setError]=useState(''), [editor,setEditor]=useState(null);
  const load=useCallback(()=>request('/me/products').then(setRows).catch(e=>setError(errorText(e))),[]);
  useEffect(()=>{load()},[load]);
  function saved() { setEditor(null); setError(''); load(); onChanged(); }
  return <section className="desk-panel">
    <div className="panel-heading"><div><h2>Listings and stock</h2><p>Set your prices and keep available quantities up to date.</p></div>
      <button className="desk-action" onClick={()=>setEditor({new:true})}><Plus size={16}/> List produce</button></div>
    {error&&<div className="form-error">{error}</div>}
    {!rows.length?<div className="desk-empty inventory-empty"><Sprout/><div><b>No produce listed yet</b><span>Add your first crop, such as organic rice, with its price and available stock.</span></div><button className="small-action" onClick={()=>setEditor({new:true})}>Add first crop</button></div>:
    <div className="table-scroll"><table className="desk-table"><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Visibility</th><th></th></tr></thead>
      <tbody>{rows.map(p=><tr key={p.id}><td><b>{p.name}</b></td><td>{p.category}</td><td>{formatMoney(p.price)} / {p.unit}</td><td>{p.stock} {p.unit}</td>
        <td><span className="status-pill">{p.active?'Active':'Hidden'}</span></td>
        <td><button className="small-action" onClick={()=>setEditor(p)}><Edit3 size={14}/> Edit</button></td></tr>)}</tbody></table></div>}
    {editor&&<ListingEditor listing={editor.new?null:editor} onClose={()=>{setEditor(null);load();}} onSaved={saved}/>}
  </section>;
}

function Dashboard() {
  const today=new Date(), earlier=new Date(); earlier.setDate(today.getDate()-29);
  const [from,setFrom]=useState(dateString(earlier)),[to,setTo]=useState(dateString(today));
  const [range,setRange]=useState({from:dateString(earlier),to:dateString(today)}),[data,setData]=useState(null),[error,setError]=useState('');
  useEffect(()=>{ let active=true; setError(''); request('/me/dashboard?'+new URLSearchParams(range))
    .then(d=>{if(active)setData(d)}).catch(e=>{if(active)setError(errorText(e))}); return()=>{active=false}; },[range]);
  const max=Math.max(1,...(data?.daily||[]).map(d=>Number(d.revenue)));
  return <section className="desk-panel"><div className="panel-heading"><div><h2>Sales dashboard</h2><p>Paid sales and inventory performance for your farm.</p></div>
    <button className="desk-action" onClick={()=>downloadReport(range.from,range.to).catch(e=>setError(errorText(e)))}><Download size={16}/> Export CSV</button></div>
    <form className="date-filter" onSubmit={e=>{e.preventDefault();setRange({from,to})}}>
      <label>From<input type="date" value={from} onChange={e=>setFrom(e.target.value)} required/></label>
      <label>To<input type="date" value={to} onChange={e=>setTo(e.target.value)} required/></label>
      <button className="small-action">Apply dates</button>
    </form>
    {error&&<div className="form-error">{error}</div>}
    {data&&<><div className="dash-metrics live-metrics">
      <div><small>PAID REVENUE</small><b>{formatMoney(data.totals.revenue)}</b><span>Selected period</span></div>
      <div><small>ORDERS</small><b>{data.totals.orders_count}</b><span>Paid orders</span></div>
      <div><small>UNITS SOLD</small><b>{data.totals.units}</b><span>Across listings</span></div>
      <div><small>OPEN ORDERS</small><b>{data.openOrders}</b><span>Awaiting delivery</span></div>
    </div>
    <h3>Sales over time</h3>
    {data.daily.length?<div className="sales-chart">{data.daily.map(d=><div key={d.sale_day} title={d.sale_day+' · '+formatMoney(d.revenue)}><i style={{height:Math.max(4,Number(d.revenue)/max*110)+'px'}}/><small>{String(d.sale_day).slice(5)}</small></div>)}</div>:<div className="desk-empty"><BarChart3/> Paid sales will appear here.</div>}
    <h3>Product performance</h3><div className="table-scroll"><table className="desk-table"><thead><tr><th>Product</th><th>Revenue</th><th>Units sold</th><th>Stock</th></tr></thead>
    <tbody>{data.products.map(p=><tr key={p.id}><td>{p.name}</td><td>{formatMoney(p.revenue)}</td><td>{p.units}</td><td>{p.stock} {p.unit}</td></tr>)}</tbody></table></div></>}
  </section>;
}

const stages=['CONFIRMED','PACKING','IN_TRANSIT','DELIVERED'];
function OrderPanel({ farmer }) {
  const [orders,setOrders]=useState([]), [error,setError]=useState(''), [busy,setBusy]=useState(''), [expanded,setExpanded]=useState('');
  const load=useCallback(()=>request('/orders').then(setOrders).catch(e=>setError(errorText(e))),[]);
  useEffect(()=>{load()},[load]);
  async function action(order,next) {
    setBusy(order.id); setError('');
    try { if(farmer) await send('/orders/'+order.id+'/fulfillment','PATCH',{status:next}); else await payForOrder(order.id); await load(); }
    catch(e) {setError(errorText(e));} finally {setBusy('');}
  }
  return <section className="desk-panel"><h2>{farmer?'Farm orders':'My orders'}</h2><p>{farmer?'Track and update delivery stages for your produce.':'View payment and delivery progress for your orders.'}</p>
    {error&&<div className="form-error">{error}</div>}
    {!orders.length?<div className="desk-empty"><Package/> No orders yet.</div>:orders.map(o=>{
      const next=stages[stages.indexOf(o.status)+1];
      return <article className="order-card" key={o.id}><div className="order-card-head"><div><b>{o.id}</b><small>{String(o.createdAt).slice(0,10)} · {formatMoney(o.total)}</small></div>
        <span className="status-pill">{label(o.status)}</span></div>
        <div className="order-actions"><button className="small-action" onClick={()=>setExpanded(expanded===o.id?'':o.id)}>{expanded===o.id?'Hide details':'Track details'}</button>
        {!farmer&&o.status==='PENDING_PAYMENT'&&<button className="desk-action" disabled={busy===o.id} onClick={()=>action(o)}>Complete payment</button>}
        {farmer&&o.paymentStatus==='PAID'&&next&&<button className="desk-action" disabled={busy===o.id} onClick={()=>action(o,next)}>Mark {label(next)} <ArrowRight size={14}/></button>}</div>
        {expanded===o.id&&<div className="order-details"><p>Payment · {label(o.paymentStatus)}</p><p>Delivery · {o.address}</p>
          {o.items.map((i,n)=><div key={n}>{i.product_name} · {i.quantity} × {formatMoney(i.unit_price)} · {label(i.fulfillment_status)}</div>)}
          {o.status!=='CANCELLED'&&o.status!=='PENDING_PAYMENT'&&<div className="tracking-steps">{stages.map((s,n)=><span key={s} className={n<=stages.indexOf(o.status)?'done':''}>{label(s)}</span>)}</div>}
        </div>}
      </article>;
    })}
  </section>;
}

function Notifications() {
  const [rows,setRows]=useState([]),[error,setError]=useState('');
  useEffect(()=>{request('/notifications').then(setRows).catch(e=>setError(e.message));},[]);
  async function read(id) {
    try { await send('/notifications/'+encodeURIComponent(id),'PATCH',{}); setRows(r=>r.map(n=>n.id===id?{...n,read_flag:true}:n)); }
    catch(e) {setError(e.message);}
  }
  return <section className="desk-panel"><h2>Notifications</h2><p>Updates from your orders and farm activity.</p>
    {error&&<div className="form-error">{error}</div>}
    {!rows.length?<div className="desk-empty"><Bell/> No notifications yet.</div>:rows.map(n=><article className="order-card" key={n.id}>
      <div className="order-card-head"><div><b>{n.title}</b><small>{n.order_code}</small></div><span className="status-pill">{n.read_flag?'Read':'New'}</span></div>
      <p>{n.message}</p>{!n.read_flag&&<button className="small-action" onClick={()=>read(n.id)}>Mark as read</button>}
    </article>)}
  </section>;
}

function BulkSourcing({ user, onQuickAdd }) {
  const [products,setProducts]=useState([]),[product,setProduct]=useState('');
  const [quantity,setQuantity]=useState(user.role==='WHOLESALER'?50:10),[error,setError]=useState('');
  useEffect(()=>{request('/products').then(setProducts).catch(e=>setError(e.message));},[]);
  const chosen=products.find(p=>String(p.id)===product);
  return <section className="desk-panel"><h2>{user.role==='WHOLESALER'?'Bulk procurement':'Retail sourcing'}</h2>
    <p>{user.role==='WHOLESALER'?'Choose a farm listing and the quantity needed for your wholesale order.':'Choose produce from a farm for your next retail purchase.'}</p>
    {error&&<div className="form-error">{error}</div>}
    <form className="bulk-form" onSubmit={e=>{e.preventDefault();if(chosen&&quantity>0&&quantity<=chosen.stock)onQuickAdd(chosen.id,quantity)}}>
      <label>Produce<select value={product} onChange={e=>setProduct(e.target.value)} required>
        <option value="">Choose a product</option>{products.filter(p=>p.stock>0).map(p=><option key={p.id} value={p.id}>{p.name} · ₹{p.price}/{p.unit} · {p.stock} available</option>)}</select></label>
      <label>Quantity {chosen&&'('+chosen.unit+')'}<input type="number" min="1" max={chosen?.stock||1000000} value={quantity} onChange={e=>setQuantity(Number(e.target.value))} required/></label>
      <button className="desk-action" disabled={!chosen}><ShoppingBasket size={16}/> Add to bag</button>
    </form>
  </section>;
}

function BuyerOverview({ user, onBrowse, onSourcing, onOrders }) {
  const business=user.role!=='CUSTOMER';
  const [orders,setOrders]=useState([]),[error,setError]=useState('');
  useEffect(()=>{
    request('/orders').then(setOrders).catch(e=>setError(e.message));
  },[business]);
  const open=orders.filter(o=>!['DELIVERED','CANCELLED'].includes(o.status)).length;
  return <div className="buyer-overview">
    <section className="role-welcome">
      <div><div className="eyebrow"><span className="eyebrow-line"/> {business?'BUSINESS BUYING':'YOUR MARKET'}</div>
      <h2>{user.role==='WHOLESALER'?'Wholesale procurement':user.role==='RETAILER'?'Retail purchasing':'Fresh picks for your kitchen'}</h2>
      <p>{business?'Source directly from farmers, order in bulk and track deliveries in one place.':'Explore fresh produce from local farms and follow your orders.'}</p></div>
      <button className="desk-action" onClick={onBrowse}><Store size={16}/> Browse produce</button>
    </section>
    <div className="buyer-stats"><div><small>ALL ORDERS</small><b>{orders.length}</b></div><div><small>IN PROGRESS</small><b>{open}</b></div>
      <div><small>DELIVERED</small><b>{orders.filter(o=>o.status==='DELIVERED').length}</b></div></div>
    {business&&<section className="desk-panel"><h2>{user.role==='WHOLESALER'?'Bulk procurement':'Retail sourcing'}</h2><p>Choose a farm listing and enter the quantity for your purchase.</p>
      <button className="desk-action" onClick={onSourcing}><ShoppingBasket size={16}/> Start purchase</button>
    </section>}
    <section className="desk-panel"><div className="panel-heading"><div><h2>Recent orders</h2><p>Your latest purchases and delivery status.</p></div>
      <button className="small-action" onClick={onOrders}>View orders <ArrowRight size={14}/></button></div>
      {error&&<div className="form-error">{error}</div>}
      {!orders.length?<div className="desk-empty"><Package/> No orders yet. Browse produce to place your first order.</div>:
        orders.slice(0,4).map(o=><div className="recent-order" key={o.id}><b>{o.id}</b><span>{formatMoney(o.total)}</span><span className="status-pill">{label(o.status)}</span></div>)}
    </section>
  </div>;
}

export function Workspace({ session, onUser, onLogout, onChanged, initialTab, onTabChange, onBrowse, onQuickAdd }) {
  const farmer=session.user.role==='FARMER';
  const tab=initialTab || (farmer?'dashboard':'overview'), setTab=onTabChange;
  const [newListing,setNewListing]=useState(false),[inventoryKey,setInventoryKey]=useState(0);
  const farmerTabs=[['dashboard','Farm dashboard',LayoutDashboard],['listings','My produce',Sprout],['orders','Incoming orders',Truck],
    ['notifications','Notifications',Bell],['profile','Farm profile',UserRound]];
  const sourcingTabs=session.user.role==='WHOLESALER'?[['sourcing','Bulk procurement',Warehouse]]:session.user.role==='RETAILER'?[['sourcing','Retail sourcing',ShoppingBasket]]:[];
  const buyerTabs=[['overview','Overview',LayoutDashboard],['browse','Browse produce',Store],...sourcingTabs,['orders','My orders',Package],
    ['notifications','Notifications',Bell],['profile','My profile',UserRound]];
  const tabs=farmer?farmerTabs:buyerTabs;
  const roleName={FARMER:'Farmer',CUSTOMER:'Customer',RETAILER:'Retailer',WHOLESALER:'Wholesaler'}[session.user.role];
  function saved() {setNewListing(false);setInventoryKey(k=>k+1);onChanged();setTab('listings');}
  function select(t) {if(t==='browse')onBrowse();else setTab(t);}
  const selected=tabs.find(t=>t[0]===tab);
  return <main className={'workspace-page role-workspace '+(farmer?'farmer-workspace':'buyer-workspace')}>
    <aside className="role-sidebar">
      <div className="role-identity"><span className="role-avatar">{farmer?<Sprout/>:session.user.role==='WHOLESALER'?<Warehouse/>:<UserRound/>}</span>
        <div><small>{roleName} account</small><b>{session.user.name}</b></div></div>
      <nav className="role-nav" aria-label={roleName+' workspace'}>{tabs.map(([id,title,Icon])=><button key={id} className={tab===id?'selected':''} onClick={()=>select(id)}><Icon size={18}/>{title}</button>)}</nav>
      <button className="role-signout" onClick={onLogout}><LogOut size={16}/> Sign out</button>
    </aside>
    <div className="role-content">
      <div className="workspace-intro"><div><div className="eyebrow"><span className="eyebrow-line"/> {roleName.toUpperCase()} WORKSPACE</div>
        <h1>{selected?.[1] || (farmer?'Farm dashboard':'Overview')}</h1>
        <p>{farmer?'Manage your harvest, orders and sales.':session.user.role==='CUSTOMER'?'Your produce and delivery activity.':'Manage sourcing and purchase orders.'}</p></div>
        {farmer&&<button className="desk-action" onClick={()=>setNewListing(true)}><Plus size={17}/> List produce</button>}
      </div>
      {farmer&&tab==='dashboard'&&<><div className="farm-start"><div className="farm-start-icon"><Sprout/></div><div><b>Ready to sell your harvest?</b>
        <p>List rice, wheat, vegetables or fruit with a price and available quantity.</p></div>
        <button className="small-action" onClick={()=>setTab('listings')}>View my produce <ArrowRight size={15}/></button></div><Dashboard/></>}
      {tab==='listings'&&<Inventory key={inventoryKey} onChanged={onChanged}/>}
      {tab==='overview'&&!farmer&&<BuyerOverview user={session.user} onBrowse={onBrowse} onSourcing={()=>setTab('sourcing')} onOrders={()=>setTab('orders')}/>}
      {tab==='sourcing'&&<BulkSourcing user={session.user} onQuickAdd={onQuickAdd}/>}
      {tab==='orders'&&<OrderPanel farmer={farmer}/>}
      {tab==='notifications'&&<Notifications/>}
      {tab==='profile'&&<Profile user={session.user} onUser={onUser}/>}
    </div>
    {newListing&&<ListingEditor onClose={()=>setNewListing(false)} onSaved={saved}/>}
  </main>;
}
