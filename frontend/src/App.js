import React, { useContext, useEffect, useState } from 'react';
import { BrowserRouter, Link, Navigate, NavLink, Outlet, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ShopContext } from './Context/ShopContext';
import LoginSignup from './Pages/LoginSignup';
import hero from './Components/Assests/hero_image.png';
import './store.css';

const money = value => '₹' + Number(value).toLocaleString('en-IN');
const departments = { womens: 'Women', mens: 'Men', kids: 'Kids' };
const categories = { womens: 'women', mens: 'men', kids: 'kid' };

function Header() {
  const { authenticated, getTotalCartItems } = useContext(ShopContext);
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const { pathname, search } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); setQuery(new URLSearchParams(search).get('q') || ''); }, [pathname, search]);
  return <header><div className="mast"><Link className="brand" to="/">Shopper<span>.</span></Link>
    <nav aria-label="Departments">{Object.entries(departments).map(([url,label]) => <NavLink key={url} to={'/'+url}>{label}</NavLink>)}</nav>
    <form role="search" onSubmit={e => { e.preventDefault(); navigate('/shop?q='+encodeURIComponent(query.trim())); }}>
      <input type="search" aria-label="Search products" placeholder="Search the collection" value={query} onChange={e=>setQuery(e.target.value)}/><button aria-label="Submit search">⌕</button></form>
    <Link to="/saved">Saved</Link>{authenticated ? <button onClick={()=>{localStorage.removeItem('auth-token'); window.location.assign('/');}}>Sign out</button> : <Link to="/login">Sign in</Link>}
    <Link className="baglink" to="/cart">Bag · {getTotalCartItems()}</Link></div></header>;
}

function Card({product:p}) {
  const navigate = useNavigate();
  const { authenticated, saved, toggleSaved } = useContext(ShopContext);
  const selected = saved.includes(String(p.id));
  return <article className="card"><div className="frame"><Link to={'/product/'+p.id}><img loading="lazy" src={p.image} alt={p.name}/></Link><button className="heart" aria-label={(selected?'Unsave ':'Save ')+p.name} aria-pressed={selected} onClick={()=>authenticated ? toggleSaved(p.id) : navigate("/login",{state:{from:"/product/"+p.id}})}>{selected?'♥':'♡'}</button></div>
    <small>{p.category === 'kid' ? 'Kids' : p.category}</small><Link className="pname" to={'/product/'+p.id}>{p.name}</Link><strong>{money(p.new_price)}</strong> {p.old_price>p.new_price && <del>{money(p.old_price)}</del>}</article>;
}
function Grid({items}) { return <div className="grid">{items.map(p=><Card key={p.id} product={p}/>)}</div>; }

function Home() {
  const { all_product } = useContext(ShopContext);
  return <main><section className="campaign"><div className="story"><small>SHOPPER JOURNAL &nbsp; / &nbsp; STYLE EDIT 01</small><h1>The everyday<br/><i>edit.</i></h1><p>Relaxed layers. Fresh silhouettes. Find your next everyday favourite.</p><Link className="cta" to="/shop">Shop the collection <span>↗</span></Link></div><div className="portrait"><img src={hero} alt="Model wearing a layered streetwear look"/><span>FIG. 01 &nbsp; / &nbsp; STREET STYLE</span></div></section>
    <section className="section"><small>THE DIRECTORY</small><h2>Shop by department</h2><div className="tiles">{Object.entries(departments).map(([url,label])=>{const p=all_product.find(item=>item.category===categories[url]);return <Link key={url} to={'/'+url}>{p&&<img alt="" src={p.image}/>}<span>{label} <b>↗</b></span></Link>})}</div></section>
    <section className="section"><small>IN THE SPOTLIGHT</small><div className="row"><h2>Collection picks</h2><Link to="/shop">View all →</Link></div><Grid items={all_product.slice(0,8)}/></section></main>;
}

function Catalog({section}) {
 const { all_product, saved } = useContext(ShopContext);
 const [params,setParams] = useSearchParams();
 const q=(params.get('q')||'').trim().toLowerCase();
 const sort=params.get('sort')||'featured', sale=params.has('sale');
 function change(key,value){const next=new URLSearchParams(params); if(value)next.set(key,value);else next.delete(key);setParams(next);}
 const items=all_product.filter(p=>(!categories[section]||p.category===categories[section])&&(section!=='saved'||saved.includes(String(p.id)))&&p.name.toLowerCase().includes(q)&&(!sale||p.old_price>p.new_price));
 if(sort==='low'||sort==='high')items.sort((a,b)=>(a.new_price-b.new_price)*(sort==='low'?1:-1));
 return <main className="section listing"><small>SHOPPER COLLECTIONS</small><h1>{departments[section]||(section==='saved'?'Saved pieces':q?'Search results':'All pieces')}</h1><div className="filters"><span>{items.length} pieces {q&&'matching “'+q+'”'}</span><label><input type="checkbox" checked={sale} onChange={e=>change('sale',e.target.checked?'1':'')}/> On sale</label><select aria-label="Sort products" value={sort} onChange={e=>change('sort',e.target.value)}><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></div>
 {items.length?<Grid items={items}/>:<p>{section==='saved'?'Tap the heart on a piece to save it here.':'No pieces match your selection.'} <Link to="/shop">Browse all pieces →</Link></p>}</main>;
}

function Detail(){
 const {productId}=useParams();
 const {all_product,addToCart,toggleSaved,saved,loading}=useContext(ShopContext);
 const p=all_product.find(item=>String(item.id)===productId);
 if(!p)return <main className="section">{loading?'Loading product…':'Product unavailable.'} <Link to="/shop">Browse collection</Link></main>;
 return <main className="section"><Link to="/shop">← Collection</Link><div className="detail"><img alt={p.name} src={p.image}/><div><small>{p.category} COLLECTION</small><h1>{p.name}</h1><h2>{money(p.new_price)} <del>{p.old_price>p.new_price&&money(p.old_price)}</del></h2><button className="cta" onClick={()=>addToCart(p.id)}>Add to bag +</button> <button className="outline" onClick={()=>toggleSaved(p.id)}>{saved.includes(productId)?'♥ Saved':'♡ Save piece'}</button>{p.description&&<p>{p.description}</p>}</div></div><h2>You may also like</h2><Grid items={all_product.filter(i=>i.category===p.category&&i!==p).slice(0,4)}/></main>;
}

function Bag(){
 const {all_product,cartItems,addToCart,removeFromCart,getTotalCartAmount}=useContext(ShopContext);
 const items=all_product.filter(p=>cartItems[p.id]>0);
 return <main className="section listing"><small>YOUR SELECTION</small><h1>Shopping bag</h1>{items.map(p=><div className="bagrow" key={p.id}><img src={p.image} alt=""/><Link to={'/product/'+p.id}>{p.name}</Link><div><button aria-label={'Decrease '+p.name} onClick={()=>removeFromCart(p.id)}>−</button> {cartItems[p.id]} <button aria-label={'Increase '+p.name} onClick={()=>addToCart(p.id)}>+</button></div><strong>{money(p.new_price*cartItems[p.id])}</strong></div>)}{items.length?<h2>Subtotal · {money(getTotalCartAmount())}</h2>:<p>Your bag is empty.</p>}<Link className="cta" to="/shop">Continue shopping →</Link></main>;
}
function RequireAccount(){
 const {authenticated,checking}=useContext(ShopContext);
 const location=useLocation();
 if(checking)return <main className="section" role="status">Checking your account...</main>;
 return authenticated ? <Outlet/> : <Navigate to="/login" replace state={{from:location.pathname+location.search}}/>;
}
function Store(){
 const {notice}=useContext(ShopContext);
 return <><Header/><Routes><Route path="/" element={<Home/>}/><Route element={<RequireAccount/>}>{['shop','saved',...Object.keys(departments)].map(section=><Route key={section} path={'/'+section} element={<Catalog section={section}/>}/>)}<Route path="/product/:productId" element={<Detail/>}/><Route path="/cart" element={<Bag/>}/></Route><Route path="/login" element={<LoginSignup/>}/><Route path="*" element={<main className="section"><h1>Page unavailable</h1><Link to="/">Back to shop</Link></main>}/></Routes><footer><Link className="brand" to="/">Shopper<span>.</span></Link><Link to="/shop">Collection</Link><Link to="/saved">Saved pieces</Link><Link to="/cart">Shopping bag</Link></footer><div className={notice?'toast':''} role="status">{notice}</div></>;
}
export default function App(){return <BrowserRouter><Store/></BrowserRouter>;}
