import { useEffect,useState } from "react"
import { Link , useNavigate} from "react-router-dom";
import  api from "./axois";
import "./home.css";
export default function Home(){
    const [books,setBooks] = useState([]);
    const [hover,setHover] = useState(null);
    const [user,setUser] = useState(null);
    const [zoomingId, setZoomingId] = useState(null);

    const navigate = useNavigate();
    const handleBorrow = (bookId) => {
     api.post('/reservations', { id: bookId })
    .then(res => alert("Reservation created!"))
    .catch(err => {
      if (err.response?.status === 401) {
        window.location.href = "/login";
      }
    });
};
   const OpenBook = (event ,id) =>{
    event.preventDefault();
    setZoomingId(id);
    setTimeout(() => navigate(`/home/${id}`), 300);
   }
    useEffect(()=>{
       api.get("/books").then(res => setBooks(res.data.data)).catch(err => console.error(err));
       


    },[]);

    return(
        <>
         <div className="container-fluid d-flex " >
            <div className="row g-4 my-3">
         {books.map(book =>(
             <div className="col-6 col-md-4 col-lg-3" key={book.id}> 
            <div className='card mx-2'>
            <Link to={`/home/${book.id}`} onClick={(event) => OpenBook(event, book.id)}>
      <img src={`http://localhost/project/${book.image_path}`} onMouseOver={()=>setHover(book.id)} onMouseLeave={()=>setHover(null)} alt="image" className='card-img-top text-center' style={{width:"300px",height:"300px",transition:"transform 0.3s ease",transform: zoomingId === book.id ? 'scale(1.2)': hover === book.id? "scale(1.05)": "scale(1.00)",border: hover === book.id? "3px solid #e72b2b": "0px"}} />
           </Link>
      <div className='card-body body' style={{width:"300px"}}>
        <p>{book.titre}</p>
        
        <button onClick={()=>handleBorrow(book.id)} style={{width:"70px"}}><img src={`http://localhost/project/borrow.png`} style={{width:"40px",height:"40px",color:"red"}} className="image"/>Borrow</button>
      </div>
     </div>
     </div>))}
     </div>
     </div>
        </>
    )
}