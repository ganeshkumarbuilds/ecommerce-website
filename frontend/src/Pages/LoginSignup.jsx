import React,{useState} from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../api';
export default function LoginSignup(){
 const { state } = useLocation();
 const destination = new URL(state?.from || "/", window.location.origin);
 const [signup,setSignup]=useState(false),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 async function submit(e){
 e.preventDefault();const body=Object.fromEntries(new FormData(e.currentTarget));setBusy(true);setError('');
 try{const response=await fetch(api+(signup?'/signup':'/login'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 if(response.status >= 500 || !response.headers.get('content-type')?.includes('application/json')){
   throw Error('The account service is temporarily unavailable. Please try again shortly.');
 }
 const data=await response.json();if(!data.success)throw Error(data.error||data.errors||'Please check your details.');localStorage.setItem('auth-token',data.token);window.location.replace(destination.origin === window.location.origin ? destination.href : '/');
 }catch(err){setError(err instanceof TypeError ? 'Could not reach the account service. Check your connection and try again.' : err.message);}finally{setBusy(false);}
 }
 return <main className="account"><h1>{signup?'Create an account':'Welcome back'}</h1>{state?.from && <p>Sign in to continue shopping.</p>}<form onSubmit={submit}>{signup&&<label>Name<input name="username" required autoComplete="name"/></label>}<label>Email address<input type="email" name="email" required autoComplete="email"/></label><label>Password<input type="password" name="password" required autoComplete={signup?'new-password':'current-password'}/></label><p role="alert">{error}</p><button className="cta" disabled={busy}>{busy?'Please wait…':signup?'Create account':'Sign in'}</button></form><button className="outline" disabled={busy} onClick={()=>{setSignup(!signup);setError('');}}>{signup?'Already registered? Sign in':'New here? Create an account'}</button></main>;
}
