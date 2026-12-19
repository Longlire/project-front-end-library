import { Link } from "react-router-dom"
import Categorie from "./Categorie"

export default function ManageBook(){
    return(<>
    <Link to={'/addbook'}>
      <Categorie name="Add Book" />
      </Link>
      <Categorie name="Borrowed Book"/>
    </>)
}