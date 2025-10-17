import React from "react";
import Sidebar from "../../layouts/Sidebar";
import Footer from "../../layouts/Footer";
import Header from "../../layouts/Header";
import { Link } from "react-router-dom";
export default function About() {
  return (
    <div className="wrapper">
      <Header />
      <Sidebar />
      <div
        className="content-wrapper iframe-mode bg-dark"
        data-widget="iframe"
        data-auto-dark-mode="true"
        data-loading-screen={750}
      >
        <div className="content-header">
          <div className="container-fluid">
            <div className="row mb-2">
              <div className="col-sm-6">
                <h1 className="m-0">About </h1>
              </div>
              <div className="col-sm-6">
                <ol className="breadcrumb float-sm-right">
                  <li className="breadcrumb-item">
                    <Link to="/home">Home</Link>
                  </li>
                  <li className="breadcrumb-item active">About </li>
                </ol>
              </div>
            </div>
          </div>
        </div>

        <section className="content">
          <div className="container-fluid">
            <div className="row">
              <div className="col-md-12">
                <div className="card" style={{ background: "#1c1d25" }}>
                  <div className="card-body">
                    <div className="row">hi </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
      <Footer />
    </div>
  );
}
