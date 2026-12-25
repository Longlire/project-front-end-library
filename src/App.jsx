import Signup from './signup'
import { Route,Routes, BrowserRouter } from 'react-router-dom'
import Header from './header'
import Signin from './signin'
import Home from './home'
import Book from './book'
import Footer from './footer'
import Users from './ManageUser'
import List from './List'
import ManageBook from './ManageBook'
import AddBook from './AddBook'
import UpdateBook from './UpdateBook'
import About from './About'
import Replay from './Replay'
import ManageLoans from './ManageLoans'
import AccountUpdate from './AccountUpdate'
import ForgetPassword from './Forget_password'
import ResetPassword from './ResetPassword'
import './App.css';

function App() {
  return(
    <div className='app-wrapper'>
      <BrowserRouter>
        <div style={{ flex: 1 }}>
          <Header />
          <Routes>
            <Route path='/signup' element={<Signup/>}/>
            <Route path='/login' element={<Signin/>}/>
            <Route path='/home' element={<Home/>}/>
            <Route path='/home/:id' element={<Book/>}/>
            <Route path='/users' element={<Users/>}/> 
            <Route path='/list' element={<List/>}/> 
            <Route path='/managebook' element={<ManageBook/>}/> 
            <Route path='/addbook' element={<AddBook/>}/> 
            <Route path='/updatebook/:id' element={<UpdateBook/>}/>
            <Route path='/about' element={<About/>}/>
            <Route path='/replay' element={<Replay/>}/>
            <Route path='/loans' element={<ManageLoans/>}/>
            <Route path='/AccountUpdate' element={<AccountUpdate/>}/>
            <Route path='/forgetpassword' element={<ForgetPassword/>}/>
            <Route path='/resetpassword' element={<ResetPassword/>}/>
          </Routes>
        </div>
        <Footer/>
      </BrowserRouter>
    </div>
  )
}

export default App
