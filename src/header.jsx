export default function Header(){

return(
    <nav className="navbar navbar-expand-lg" style={{backgroundColor:"black" , height:"50px",padding: 0,overflow: "hidden"}}>
     <div className="container-fluid">
        <ul className="navbar-nav">
          <li className="nav-item" style={{color:"#fff"}}>
            <a className="nav-link" href={'/home'}  style={{color:"#fff"}}>Home</a>
          </li>
          <li className="nav-item">
            <a className="nav-link" style={{color:"#fff"}}>list</a>
          </li>
          <li className="nav-item " style={{position:"absolute",right:"1%"}}>
           <button style={{backgroundColor:"#51df74", border:"0px",borderRadius:"2px"}}><a className="nav-link" href="/login">  Log in  </a></button>
          </li>
        </ul> 
     </div>
     
    </nav>
)
}