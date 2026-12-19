import { useState,useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from './axois';
export default function UpdateBook(){
   const [book,setBook]= useState({titre:'',
                          image_path:'',
                          auteur:'',
                          isbn:'',
})
 const handleAdd = (e)=>{
    e.preventDefault();
    api.post('/books',book).then(res => alert("Book Updated!"))
  .catch(err => console.error(err.response?.data));;
 }
  const {id} = useParams();
  useEffect(()=>{
    api.get(`/books/${id}`).then(data =>{
        console.log("book data:", data.data);
      console.log("image_path:", data.data.image_path);
      setBook(data.data.data)
    
  }).catch(e => console.error(e));
  },[id])
    return(
        <>
         <div className="container-fluid d-flex justify-content-center" >
          <form onSubmit={handleAdd}>
         <div className='card carddes shadow  rounded' style={{width:"80%"}} >
      <span className='card-header text-center'>
        Add Book
      </span>
      <div className='card-body body'>
      <div className="row my-2">
        <label>Title:</label>
        <div className="col-12">
       <input name='name' className='form-control' value={book.titre} onChange={e => setBook({...book,titre: e.target.value})}/>
       </div>
      </div>
      <div className="row my-2">
        <label>Image_path:</label>
        <div className="col-12">
       <input name='name' className='form-control' value={book.image_path} onChange={e => setBook({...book,image_path: e.target.value})}/>
       </div>
      </div>
      <div className="row my-2">
        <label>author:</label>
       <div className="col-12">
       <input name='email' className='form-control'  value={book.auteur} onChange={e => setBook({...book,auteur: e.target.value})}/>
       </div>
      </div>
      <div className="row ">
        <label>ISBN:</label>
        <div className="col-12">
       <input name='password' className='form-control'  value={book.isbn} onChange={e => setBook({...book,isbn: e.target.value})}/>
       </div>
      </div>
     
      <button className='mt-2 form-control button' type='submit'><span>Update</span></button>
      </div>
     </div>
     </form>
     </div>
        </>
    )
}