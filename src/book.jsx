import api from "./axois"
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react"
export default function Book(){
  const[book,setBook] = useState(null);
  const {id} = useParams();
  useEffect(()=>{
    api.get(`/books/${id}`).then(data =>{
        console.log("book data:", data.data);
      console.log("image_path:", data.data.image_path);
      setBook(data.data.data)
    
  }).catch(e => console.error(e));
  },[id])
    if (!book) return <p>Loading...</p>;

  return(<>
    <div className="card border border-2 my-3 shadow" style={{height:"300px"}}>
     <div className="row">
      <div className="col-4">
    <img src={`http://localhost/project/${book.image_path}`} style={{height:"50%"}} />
    </div>
    <div className="col-7">
        <p >titre : {book.titre}</p>
    </div>
    </div>
    </div>
  </>)
}