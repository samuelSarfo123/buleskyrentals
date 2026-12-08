import React from "react"
import { Link } from "react-router-dom"
import { FaFacebookF, FaInstagram, FaXTwitter } from "react-icons/fa6";
export default function Footer(){
  return(
    <footer className="site-footer">
        <div className="footer-container">
          <div className="footer-brand">
             <Link className="footer-logo">
                <span className="footer-logo-icon">B</span>
                <span>BlueSky</span>    
                <strong>Rentals</strong>        
             </Link>

             <p>
                Find your place under the blue sky.
                Discover beautiful stays and make 
                every trip feel like home.
             </p>

             <div className="footer-socials">
                <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook">
                   <FaFacebookF />
                </a>

                <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram">
                     <FaInstagram />
                 </a>

                <a href="https://x.com/" target="_blank" rel="noreferrer" aria-label="X"> 
                   <FaXTwitter /> 
                </a>  
             </div>
          </div>

          <div className="footer-link">
            <h3>Explore</h3>
            <Link to="/">Home</Link>
            <Link to="/about">About</Link>
          </div>

          <div className="footer-link">
            <h3>Need Help?</h3>
            <Link to="/about">Contact Us</Link>
            <Link to="/about">Learn About Us</Link>
            <a href="mailto:blueskyrentals@gmail.com"> Email Us </a>
          </div>
        </div>

     <div className="footer-bottom">
        <p>© {new Date().getFullYear()} BlueSky Rentals. All rights reserved.</p>

         <div className="footer-legal">
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms of Service</Link>
        </div>
     </div>

    </footer>
  )
}