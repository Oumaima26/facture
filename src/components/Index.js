import React from 'react'
import Navbar from '../layouts/Navbar'
import Sidebar from '../layouts/Sidebar'
import Footer from '../layouts/Footer'

export default function Index() {
  return (
  <div className="wrapper">
  {/* Navbar */}
  <Navbar/>
  {/* /.navbar */}
  {/* Main Sidebar Container */}
 <Sidebar/>
  {/* Content Wrapper. Contains page content */}
  <div className="content-wrapper iframe-mode bg-dark" data-widget="iframe" data-auto-dark-mode="true" data-loading-screen={750}>
    <div className="nav navbar navbar-expand-lg navbar-dark border-bottom border-dark p-0">
      <a className="nav-link bg-danger" href="#" data-widget="iframe-close">Close</a>
      <a className="nav-link bg-dark" href="#" data-widget="iframe-scrollleft"><i className="fas fa-angle-double-left" /></a>
      <ul className="navbar-nav" role="tablist">
      </ul>
      <a className="nav-link bg-dark" href="#" data-widget="iframe-scrollright"><i className="fas fa-angle-double-right" /></a>
      <a className="nav-link bg-dark" href="#" data-widget="iframe-fullscreen"><i className="fas fa-expand" /></a>
    </div>
    <div className="tab-content">
      <div className="tab-empty">
        <h2 className="display-4">No tab selected!</h2>
      </div>
    </div>
  </div>
  {/* /.content-wrapper */}
 <Footer/>
  {/* Control Sidebar */}
  <aside className="control-sidebar control-sidebar-dark">
    {/* Control sidebar content goes here */}
  </aside>
  {/* /.control-sidebar */}
</div>

  )
}
