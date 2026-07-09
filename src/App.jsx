import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import "./styles/Style.css";
import Upload from "./pages/Upload";
import Inventory from "./pages/Inventory";
import ProductDetails from "./pages/ProductDetails";
import { useState } from 'react';
import "./styles/Style.css";

export default function App() {
  const [selectedProduct, setSelectedProduct] = useState(null);

  return (  
    <Router>
      <div className="app-container">
        <Navbar />
        <div className="main-layout">
          <Sidebar />
          <div className="content">
            
              <Routes>
                <Route path="/" element={<Upload />} />
                <Route path="/inventory" element={<Inventory />} />
                <Route path="/details" element={<ProductDetails product={selectedProduct} />} />
              </Routes>
            
          </div>
        </div>
      </div>
    </Router>
  );
}
