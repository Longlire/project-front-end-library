import { useState,useEffect } from 'react';
import api from './axois';
import './signup.css';
export default function Signup(){
   const [user,setUser]= useState({nom:'',
                          prenom:'',
                          email:'',
                          password:'',
                          password_confirmation: '',
})
 const handleSubmit = (e)=>{
    e.preventDefault();
    api.post('/register',user);
 }
    return(
        <>
         <div className="container-fluid d-flex justify-content-center" >
          <form onSubmit={handleSubmit}>
         <div className='card carddes shadow  rounded' style={{width:"80%"}} >
      <span className='card-header text-center'>
        sign up 
      </span>
      <div className='card-body body'>
      <div className="row my-2">
        <label>First Name:</label>
        <div className="col-12">
       <input name='name' className='form-control' value={user.prenom} onChange={e => setUser({...user,prenom: e.target.value})}/>
       </div>
      </div>
      <div className="row my-2">
        <label>Last Name:</label>
        <div className="col-12">
       <input name='name' className='form-control' value={user.nom} onChange={e => setUser({...user,nom: e.target.value})}/>
       </div>
      </div>
      <div className="row my-2">
        <label>Email:</label>
       <div className="col-12">
       <input name='email' className='form-control'  value={user.email} onChange={e => setUser({...user,email: e.target.value})}/>
       </div>
      </div>
      <div className="row ">
        <label>Password:</label>
        <div className="col-12">
       <input name='password' className='form-control'  value={user.password} onChange={e => setUser({...user,password: e.target.value})}/>
       </div>
      </div>
      <div className="row ">
        <label>Password Confirmation:</label>
        <div className="col-12">
       <input name='password' className='form-control'  value={user.password_confirmation} onChange={e => setUser({...user,password_confirmation: e.target.value})}/>
       </div>
      </div>
      <button className='mt-2 form-control button' type='submit'><span>Sign up</span></button>
      </div>
     </div>
     </form>
     </div>
        </>
    )
}