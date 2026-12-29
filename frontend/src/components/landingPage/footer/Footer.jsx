import React from 'react'
import { TechStack } from './TechStack'

function Footer() {
  return (
    <footer id="Contact" className="landing-footer w-full">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 md:py-12">
        <TechStack />
        <div className="landing-footer-grid grid grid-cols-1 gap-8 border-t pt-8 md:grid-cols-3 md:gap-10">
          <div>
            <h3 className="landing-footer-title mb-3 text-sm font-semibold">About Us</h3>
            <p className="landing-footer-copy max-w-xs text-xs leading-6">
              Your trusted chat application for seamless communication.
            </p>
          </div>
          <div>
            <h3 className="landing-footer-title mb-3 text-sm font-semibold">Quick Links</h3>
            <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
              <li><a href="#home">Home</a></li>
              <li><a href="#Service">Features</a></li>
              <li><a href="#Contact">Contact</a></li>
            </ul>
          </div>
          <div>
            <h3 className="landing-footer-title mb-3 text-sm font-semibold">Connect</h3>
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
              <a href="https://x.com/Shubham31459053">Twitter</a>
              <a href="https://www.linkedin.com/in/shubham-yadav-7a24a8157/">LinkedIn</a>
              <a href="https://github.com/Shubham-Yadav04">GitHub</a>
            </div>
          </div>
        </div>
        <div className="landing-footer-bottom mt-8 border-t pt-5 text-center text-xs">
          <p>&copy; 2024 Chat App. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
