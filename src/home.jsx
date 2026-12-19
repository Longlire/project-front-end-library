import { useEffect,useState } from "react"
import { Link , useLocation, useNavigate} from "react-router-dom";
import  api from "./axois";
import "./home.css";
export default function Home(){
    const [books,setBooks] = useState([]);
    const [hover,setHover] = useState(null);
    const [user,setUser] = useState(null);
    const [zoomingId, setZoomingId] = useState(null);
    const [search,setSearch] = useState('');
    const [role,setRole] =useState('');
    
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
    const location = useLocation();
 useEffect(()=>{
  const token = localStorage.getItem('token');
  if(token){
  api.get('/me').then(
    res => setRole(res.data.user.role)
  ).catch(()=>localStorage.removeItem('token'))
    }},[location]
 )
    const filterbooks = books.filter(book => book.titre.toLowerCase().includes(search.toLowerCase()))
    return(
        <>
        <div className="d-flex justify-content-center mt-3">
           <input placeholder=" Search" className="rounded" style={{width:"350px",height:"40px"}} value={search} onChange={e => {setSearch(e.target.value) ; setMargin(10)}}  />
           </div>
         <div className="container-fluid d-flex " >
          
            <div className="row g-4 my-5 w-100" >
         {filterbooks.map(book =>(
             <div className="col-6 col-md-4 col-lg-3 " key={book.id} > 
            <div className='card mx-2'>
            <Link to={`/home/${book.id}`} onClick={(event) => OpenBook(event, book.id)}>
      <img src={`http://localhost/project/${book.image_path}`} onMouseOver={()=>setHover(book.id)} onMouseLeave={()=>setHover(null)} alt="image" className='card-img-top text-center' style={{width:"300px",height:"300px",transition:"transform 0.3s ease",transform: zoomingId === book.id ? 'scale(1.2)': hover === book.id? "scale(1.05)": "scale(1.00)",border: hover === book.id? "3px solid #e72b2b": "0px"}} />
           </Link>
      <div className='card-body body' style={{width:"300px"}}>
        <p>{book.titre}</p>
        
        <button onClick={()=>handleBorrow(book.id)} style={{width:"70px"}} className="borrow-button"><img src={`http://localhost/project/borrow.png`} style={{width:"40px",height:"40px",color:"red"}} className="borrow=icon"/>Borrow</button>
        {role === "admin" && (
          <div className="d-flex justify-content-right" >
          <Link to={`/updatebook/${book.id}`}><button className="btn btn-primary ">Update</button></Link>
          </div>
        )}
      </div>
     </div>
     </div>))}
     </div>
     </div>
        </>
    )
}