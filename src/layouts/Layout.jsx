import React from "react"
import Header from "../components/Header"
import { Outlet } from "react-router-dom"
import Footer from "../components/Footer"

export default function Layout() {
    return(
       
        <>    
           <Header />
             
           <main className="main-content">
              <Outlet />
           </main>
              <Footer />

        </>
    )
}