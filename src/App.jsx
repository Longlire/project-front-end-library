import { useState } from 'react'
import Signup from './signup'
import { Route,Routes, BrowserRouter } from 'react-router-dom'
import Header from './header'
import Signin from './signin'
import Home from './home'
import Book from './book'
import Footer from './footer'
import './App.css';

function App() {
  const [count, setCount] = useState(0)

  return(
    <>
    <div className='app-wrapper'>
    <Header />
      <div style={{ flex: 1 }}>
    <BrowserRouter>
     <Routes>
      <Route path='/signup' element={<Signup/>}/>
      <Route path='/login' element={<Signin/>}/>
      <Route path='/home' element={<Home/>}/>
      <Route path='/home/:id' element={<Book/>}/>
     </Routes>
    </BrowserRouter>
    </div>
    <Footer/>
    </div>
    </>
  )
}

export default App
