import React, { useEffect, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { Dialog } from './Workspace';
import { payForOrder, request, send } from './api';

export function Checkout({ cart, products, user, onClose, onCreated, onPaid }) {
  const [items]=useState(()=>Object.entries(cart).map(([productId,quantity])=>({productId:Number(productId),quantity})));
  const [total]=useState(()=>items.reduce((n,i)=>n+Number(products.find(p=>p.id===i.productId)?.price||0)*i.quantity,0));
  const [order,setOrder]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[mode,setMode]=useState('');
  useEffect(()=>{request('/payments/config').then(d=>setMode(d.mode)).catch(()=>{});},[]);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('');
    try {
      let current=order;
      if(!current) {
        const form=new FormData(e.currentTarget);
        current=await send('/orders','POST',{address:form.get('address'),items});
        setOrder(current); onCreated();
      }
      await payForOrder(current.id);
      onPaid(current.id);
    } catch(e) { setError(e.message); } finally { setBusy(false); }
  }
  return <Dialog onClose={()=>{if(!busy)onClose()}} title="Checkout">
    <div className="eyebrow"><span className="eyebrow-line"/> ORDER CHECKOUT</div>
    <h2 className="dialog-title">{order?'Complete payment.':'Delivery details.'}</h2>
    <p className="dialog-sub">Ordering as {user.name}. Your stock is reserved for 20 minutes after checkout starts.</p>
    <form className="workspace-form" onSubmit={submit}>
      {!order&&<label>Delivery address<textarea name="address" required maxLength={500} rows="4" placeholder="Enter the full delivery address"/></label>}
      {order&&<div className="form-success">Order {order.id} is reserved.</div>}
      <div className="order-mini"><span>{items.reduce((n,i)=>n+i.quantity,0)} units</span><b>₹{total.toLocaleString('en-IN')}</b></div>
      {error&&<div className="form-error" role="alert">{error}</div>}
      {mode==='demo'&&<p className="payment-note">Demo payment mode is active. No money will be charged.</p>}
      {mode==='disabled'&&<p className="form-error">Payments are currently unavailable.</p>}
      <button className="checkout-btn" disabled={busy||mode==='disabled'}>{busy?'Processing…':mode==='demo'?'Confirm demo order':order?'Retry payment':'Continue to payment'} {mode==='demo'?<Check size={16}/>:<ArrowRight size={16}/>}</button>
      {order&&<small>You can also finish payment from My orders.</small>}
    </form>
  </Dialog>;
}
