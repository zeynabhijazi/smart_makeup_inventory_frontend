import React from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Style.css";

export default function ProductCard({ product }) {
  const navigate = useNavigate();

  const handleViewDetails = () => {
    // Pass the entire product object to the details page
    navigate('/details', { state: { product } });
  };

  return (
    <div className="product-card glass-card">
      <div className="product-img-wrapper">
        <img src={product.image || "https://via.placeholder.com/400"} alt={product.product_name} className="product-img" />
        <div className="product-badge">{product.product_type}</div>
      </div>
      <div className="product-info">
        <h3>{product.product_name}</h3>
        <div className="product-details">
          <div className="detail-item">
            <span className="detail-label">Price predicted:</span>
            <span className="detail-value">${ product.price_predicted}</span>
             <span className="detail-label">Price Modified:</span>
            <span className="detail-value">${ product.price_modified}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Stock</span>
            <span className="detail-value">{product.quantity} units</span>
          </div>
        </div>
        <div className="product-actions">
          <button className="btn-primary" onClick={handleViewDetails}>View Details</button>
        </div>
      </div>
    </div>
  );
}