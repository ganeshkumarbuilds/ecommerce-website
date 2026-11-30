import React, { createContext, useEffect, useRef, useState } from 'react';
import catalog from '../Components/Assests/all_product';
export const ShopContext=createContext(null);
const api=process.env.REACT_APP_API_URL || 'https://ecommerce-website-backend-xmvr.onrender.com';
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))||fallback;}catch{return fallback;}}
export default function ShopContextProvider({children}){
 const token=localStorage.getItem('auth-token');
 const [authenticated,setAuthenticated]=useState(false);
 const [checking,setChecking]=useState(Boolean(token));
 const [all_product,setProducts]=useState(catalog);
 const [loading,setLoading]=useState(true);
 const [cartItems,setCart]=useState({});
 const [saved,setSaved]=useState([]);
 const [notice,setNotice]=useState('');
 const account=useRef(null);
 const timer=useRef(), queue=useRef(Promise.resolve());
 function announce(message){clearTimeout(timer.current);setNotice(message);timer.current=setTimeout(()=>setNotice(''),2400);}
 useEffect(()=>{
 let active=true;
 fetch(api+'/allproducts').then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{if(active&&Array.isArray(data))setProducts(data);}).catch(()=>{}).finally(()=>{if(active)setLoading(false);});
 if(token)queue.current=fetch(api+'/getcart',{method:'POST',headers:{'auth-token':token}}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{if(active){
 const payload=JSON.parse(atob(token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));
 setSaved(read('shopper-saved-'+payload.user.id,[]));
 account.current=payload.user.id;
 setCart(data||{});
 setAuthenticated(true);
 }}).catch(()=>{if(active)announce('Please sign in to continue shopping.');}).finally(()=>{if(active)setChecking(false);});
 return ()=>{active=false;clearTimeout(timer.current);};
 },[token]);
 useEffect(()=>{if(authenticated)localStorage.setItem('shopper-saved-'+account.current,JSON.stringify(saved));},[authenticated,saved]);
 function toggleSaved(id){if(!authenticated)return;const key=String(id);setSaved(prev=>prev.includes(key)?prev.filter(i=>i!==key):[...prev,key]);}
 function update(id,delta){
 const apply=()=>{setCart(prev=>({...prev,[id]:Math.max(0,(Number(prev[id])||0)+delta)}));announce(delta>0?'Added to your bag':'Bag updated');};
 if(!authenticated)return;
 queue.current=queue.current.then(async()=>{const r=await fetch(api+(delta>0?'/addtocart':'/removefromcart'),{method:'POST',headers:{'Content-Type':'application/json','auth-token':token},body:JSON.stringify({itemId:id})});if(!r.ok)throw Error();apply();}).catch(()=>announce('Could not update your bag. Please retry.'));
 }
 const getTotalCartAmount=()=>all_product.reduce((sum,p)=>sum+p.new_price*(cartItems[p.id]||0),0);
 const getTotalCartItems=()=>all_product.reduce((sum,p)=>sum+Number(cartItems[p.id]||0),0);
 return <ShopContext.Provider value={{authenticated,checking,all_product,loading,cartItems,saved,toggleSaved,notice,getTotalCartAmount,getTotalCartItems,addToCart:id=>update(id,1),removeFromCart:id=>update(id,-1)}}>{children}</ShopContext.Provider>;
}
