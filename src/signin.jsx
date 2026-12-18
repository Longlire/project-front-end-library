import './signup.css';
import api from './axois';
import { useState,useEffect, useReducer } from 'react';
import { useNavigate } from 'react-router-dom';
export default function Signin(){
    const [user,setUser]= useState({email:'',
      password:''
    });
    const [role,setRole] = useState({});
    const [exist,setExist] = useState(false);
    const [message,setMessage] = useState('');
    const navigate = useNavigate();
    const handleLogin = ()=>{
      api.get('/login',user).then(res=>{ if(res.data.email == user.email && res.data.password == user.password ) {setExist(true); setRole(res.data.role)}} );
      if(!exist){
         setMessage('email or password is not exist');
      }
      else{
        if(role == "admin"){
           setLink('/homeadmin');
        }
        if(role == "adherant"){
          setLink('/home');
        }
      }
    }
    return(
        <>
         <div className="container-fluid d-flex justify-content-center " >
         <div className='card carddes shadow rounded' style={{width:"40%",height:"350px"}}>
      <span className='card-header text-center'>
        sign in
      </span>
      <div className='card-body body d-flex flex-column justify-content-center'>
      
      <div className="row my-2 ">
        <label>Email:</label>
       
       <div className="col-12">
       <input className='form-control' name='email' value={user.email} onChange={e=>setUser({...user,email: e.target.value})} />
       </div>
      </div>
      <div className="row mt-4 mb-5">
        <label>Password:</label>
        <div className="col-12">
       <input className='form-control' name='password' value={user.password} onChange={e=>setUser({...user,password:e.target.value})}  />
       </div>
      </div>
      <span>{message}</span>
      <button className='form-control button' onClick={Interface}>Log in</button>
      
      <span className='text-center'>if you don t have account, <a href='/signup'>create one </a></span>
      </div>
     </div>
     </div>
        </>
    )
}