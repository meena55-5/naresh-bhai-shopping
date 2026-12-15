import { useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { addDoc, collection, doc, getDoc, onSnapshot, orderBy, query, serverTimestamp, setDoc, where } from "firebase/firestore";
import { auth, db, firebaseReady } from "./firebase";
import { ShoppingBag, Search, ShoppingCart, User, Store, ShieldCheck, LogOut, Plus, Minus, Package, X } from "lucide-react";

const money = n => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(n || 0));
const demoProducts = [
  { id:"demo1", name:"Men's Casual Shoes", category:"Footwear", price:899, stock:20, sellerName:"Demo Store", image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700", description:"Daily wear casual shoes" },
  { id:"demo2", name:"Wireless Headphones", category:"Electronics", price:1299, stock:15, sellerName:"Demo Store", image:"https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700", description:"Wireless headphones" },
  { id:"demo3", name:"Travel Backpack", category:"Fashion", price:699, stock:12, sellerName:"Demo Store", image:"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700", description:"Everyday backpack" },
  { id:"demo4", name:"Home Decor Lamp", category:"Home", price:549, stock:8, sellerName:"Demo Store", image:"https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=700", description:"Modern table lamp" }
];

export default function App() {
  const [user,setUser] = useState(null), [profile,setProfile] = useState(null);
  const [products,setProducts] = useState(demoProducts), [cart,setCart] = useState([]);
  const [search,setSearch] = useState(""), [category,setCategory] = useState("All");
  const [view,setView] = useState("shop"), [authOpen,setAuthOpen] = useState(false);
  const [email,setEmail] = useState(""), [password,setPassword] = useState(""), [fullName,setFullName] = useState("");
  const [isRegister,setIsRegister] = useState(false), [notice,setNotice] = useState("");
  const [productForm,setProductForm] = useState({name:"",category:"General",price:"",stock:"",image:"",description:""});
  const [orders,setOrders] = useState([]);

  useEffect(() => onAuthStateChanged(auth, async u => {
    setUser(u);
    if (u && firebaseReady) {
      const snap = await getDoc(doc(db,"users",u.uid));
      setProfile(snap.exists() ? snap.data() : { role:"customer", name:u.displayName || u.email });
    } else setProfile(null);
  }), []);

  useEffect(() => {
    if (!firebaseReady) return;
    return onSnapshot(query(collection(db,"products"), where("active","==",true)), snap => {
      const rows = snap.docs.map(d=>({id:d.id,...d.data()}));
      setProducts(rows);
    }, () => setNotice("Firebase rules/setup check करें।"));
  }, []);

  useEffect(() => {
    if (!user || !firebaseReady) return;
    const q = query(collection(db,"orders"), orderBy("createdAt","desc"));
    return onSnapshot(q, snap => setOrders(snap.docs.map(d=>({id:d.id,...d.data()}))));
  }, [user]);

  const categories = ["All",...new Set(products.map(p=>p.category || "General"))];
  const filtered = useMemo(()=>products.filter(p=>(category==="All" || p.category===category) && `${p.name} ${p.category} ${p.sellerName||""}`.toLowerCase().includes(search.toLowerCase())),[products,category,search]);
  const total = cart.reduce((s,p)=>s+p.price*p.qty,0);
  const isAdmin = profile?.role === "admin";

  const notify = msg => { setNotice(msg); setTimeout(()=>setNotice(""),3500); };
  async function handleAuth(e) {
    e.preventDefault();
    try {
      if (isRegister) {
        const cred = await createUserWithEmailAndPassword(auth,email,password);
        await setDoc(doc(db,"users",cred.user.uid),{name:fullName,email,role:"customer",createdAt:serverTimestamp()});
      } else await signInWithEmailAndPassword(auth,email,password);
      setAuthOpen(false); setEmail(""); setPassword(""); setFullName("");
    } catch(err) { notify(err.message); }
  }
  function addToCart(p) {
    setCart(old=>{ const found=old.find(x=>x.id===p.id); return found ? old.map(x=>x.id===p.id?{...x,qty:x.qty+1}:x) : [...old,{...p,qty:1}]; });
    notify("प्रोडक्ट कार्ट में जोड़ दिया गया");
  }
  function changeQty(id,delta) { setCart(old=>old.map(p=>p.id===id?{...p,qty:Math.max(1,p.qty+delta)}:p)); }
  async function checkout() {
    if (!user) { setAuthOpen(true); notify("ऑर्डर करने के लिए पहले लॉगिन करें"); return; }
    if (!firebaseReady) { notify("ऑर्डर सेव करने के लिए पहले Firebase सेटअप करें।"); return; }
    try {
      await addDoc(collection(db,"orders"),{customerId:user.uid,customerEmail:user.email,items:cart.map(({id,name,price,qty,sellerId})=>({productId:id,name,price,qty,sellerId:sellerId||null})),total,status:"placed",paymentMethod:"COD",paymentStatus:"pending",createdAt:serverTimestamp()});
      setCart([]); setView("orders"); notify("आपका ऑर्डर सफलतापूर्वक दर्ज हुआ");
    } catch(err) { notify(err.message); }
  }
  async function addProduct(e) {
    e.preventDefault();
    if (!firebaseReady || !user || !isAdmin) return notify("Admin Firebase login जरूरी है।");
    try {
      await addDoc(collection(db,"products"),{...productForm,price:Number(productForm.price),stock:Number(productForm.stock),sellerId:user.uid,sellerName:"Naresh Bhai Shopping",active:true,createdAt:serverTimestamp()});
      setProductForm({name:"",category:"General",price:"",stock:"",image:"",description:""}); notify("प्रोडक्ट जोड़ दिया गया");
    } catch(err) { notify(err.message); }
  }

  return <div className="app">
    <header className="topbar">
      <button className="brand" onClick={()=>setView("shop")}><span className="brandIcon"><ShoppingBag size={23}/></span><span>Naresh Bhai <b>Shopping</b><small>सब कुछ, एक ही जगह</small></span></button>
      <div className="search"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="सामान, ब्रांड और दुकान खोजें..."/></div>
      <nav>
        <button onClick={()=>setView("shop")}>होम</button>
        {user && <button onClick={()=>setView("orders")}>मेरे ऑर्डर</button>}
        {isAdmin && <button onClick={()=>setView("admin")}>Admin</button>}
        <button className="cartBtn" onClick={()=>setView("cart")}><ShoppingCart size={18}/> कार्ट <b>{cart.reduce((s,p)=>s+p.qty,0)}</b></button>
        {user ? <button onClick={()=>signOut(auth)} title="Logout"><LogOut size={18}/></button> : <button onClick={()=>setAuthOpen(true)}><User size={18}/> लॉगिन</button>}
      </nav>
    </header>

    {!firebaseReady && <div className="setupNotice">Preview Mode: ऐप का डिजाइन चल रहा है। असली Login, Products और Orders चालू करने के लिए Firebase सेटअप करना होगा।</div>}
    {notice && <div className="toast">{notice}</div>}

    {view==="shop" && <>
      <section className="hero"><div><span className="eyebrow">WELCOME TO OUR MARKETPLACE</span><h1>आपकी पसंद,<br/><em>आपकी शॉपिंग।</em></h1><p>अलग-अलग दुकानों के हजारों प्रोडक्ट एक ही जगह।</p><button className="primary" onClick={()=>document.getElementById("catalog")?.scrollIntoView({behavior:"smooth"})}>अभी खरीदारी करें</button></div><div className="heroArt"><div className="heroCircle"><ShoppingBag size={100}/></div><span className="floatTag">Smart Shopping ✦</span></div></section>
      <main id="catalog" className="content"><div className="sectionHead"><div><span className="eyebrow">OUR COLLECTION</span><h2>लोकप्रिय प्रोडक्ट</h2></div><span className="muted">{filtered.length} प्रोडक्ट</span></div>
        <div className="chips">{categories.map(c=><button className={category===c?"chip active":"chip"} key={c} onClick={()=>setCategory(c)}>{c==="All"?"सभी":c}</button>)}</div>
        <div className="products">{filtered.map(p=><article className="product" key={p.id}><div className="productImg"><img src={p.image || "https://placehold.co/600x450?text=Product"} onError={e=>e.currentTarget.src="https://placehold.co/600x450?text=Product"} alt={p.name}/><span className="seller">{p.sellerName || "Marketplace Seller"}</span></div><div className="productInfo"><small>{p.category}</small><h3>{p.name}</h3><p>{p.description || "Quality product"}</p><div className="productBottom"><b>{money(p.price)}</b><button onClick={()=>addToCart(p)}><Plus size={16}/> कार्ट</button></div></div></article>)}</div>
      </main>
    </>}

    {view==="cart" && <main className="content narrow"><div className="sectionHead"><h2>आपका कार्ट</h2><button className="textBtn" onClick={()=>setView("shop")}>खरीदारी जारी रखें</button></div>{cart.length===0?<div className="empty"><ShoppingCart size={42}/><h3>आपका कार्ट खाली है</h3><button className="primary" onClick={()=>setView("shop")}>प्रोडक्ट देखें</button></div>:<><div className="cartList">{cart.map(p=><div className="cartRow" key={p.id}><img src={p.image} alt=""/><div className="grow"><b>{p.name}</b><small>{money(p.price)} प्रति पीस</small></div><div className="qty"><button onClick={()=>changeQty(p.id,-1)}><Minus size={14}/></button>{p.qty}<button onClick={()=>changeQty(p.id,1)}><Plus size={14}/></button></div><b>{money(p.price*p.qty)}</b><button className="iconBtn" onClick={()=>setCart(old=>old.filter(x=>x.id!==p.id))}><X size={17}/></button></div>)}</div><div className="summary"><div><span>कुल राशि</span><b>{money(total)}</b></div><button className="primary full" onClick={checkout}>COD से ऑर्डर करें</button><small>अभी शुरुआती वर्जन में Cash on Delivery उपलब्ध है।</small></div></>}</main>}

    {view==="orders" && <main className="content narrow"><h2>मेरे ऑर्डर</h2>{orders.filter(o=>o.customerId===user?.uid || isAdmin).length===0?<div className="empty"><Package size={40}/><p>अभी कोई ऑर्डर नहीं है।</p></div>:orders.filter(o=>o.customerId===user?.uid || isAdmin).map(o=><div className="orderCard" key={o.id}><div><b>ऑर्डर #{o.id.slice(0,8).toUpperCase()}</b><small>{o.status || "placed"} · {o.paymentMethod || "COD"}</small></div><strong>{money(o.total)}</strong></div>)}</main>}

    {view==="admin" && <main className="content narrow"><div className="sectionHead"><div><span className="eyebrow">CONTROL CENTER</span><h2>Admin Dashboard</h2></div><ShieldCheck size={30}/></div><div className="stats"><div><small>कुल प्रोडक्ट</small><b>{products.length}</b></div><div><small>कुल ऑर्डर</small><b>{orders.length}</b></div><div><small>ऑर्डर वैल्यू</small><b>{money(orders.reduce((s,o)=>s+(o.total||0),0))}</b></div></div><h3>नया प्रोडक्ट जोड़ें</h3><form className="productForm" onSubmit={addProduct}>{Object.keys(productForm).map(k=><label key={k}>{({name:"प्रोडक्ट नाम",category:"कैटेगरी",price:"कीमत (₹)",stock:"स्टॉक",image:"Image URL",description:"विवरण"})[k]}<input required={["name","price","stock"].includes(k)} value={productForm[k]} onChange={e=>setProductForm({...productForm,[k]:e.target.value})} placeholder={k==="image"?"https://...":""}/></label>)}<button className="primary">प्रोडक्ट सेव करें</button></form><h3>हाल के ऑर्डर</h3>{orders.slice(0,10).map(o=><div className="orderCard" key={o.id}><div><b>{o.customerEmail}</b><small>{o.status}</small></div><strong>{money(o.total)}</strong></div>)}</main>}

    <footer><b>Naresh Bhai Shopping</b><span>एक नया भारतीय ऑनलाइन मार्केटप्लेस</span><small>© {new Date().getFullYear()} All rights reserved.</small></footer>

    {authOpen && <div className="modalShade" onClick={()=>setAuthOpen(false)}><form className="modal" onSubmit={handleAuth} onClick={e=>e.stopPropagation()}><button type="button" className="close" onClick={()=>setAuthOpen(false)}><X/></button><span className="eyebrow">WELCOME BACK</span><h2>{isRegister?"नया अकाउंट बनाएँ":"लॉगिन करें"}</h2>{isRegister && <input required value={fullName} onChange={e=>setFullName(e.target.value)} placeholder="पूरा नाम"/>}<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="ईमेल"/><input required minLength="6" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="पासवर्ड (कम से कम 6 अक्षर)"/><button className="primary full">{isRegister?"रजिस्टर करें":"लॉगिन"}</button><button type="button" className="textBtn" onClick={()=>setIsRegister(!isRegister)}>{isRegister?"पहले से अकाउंट है? लॉगिन":"नया अकाउंट बनाएँ"}</button></form></div>}
  </div>;
}