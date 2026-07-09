import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/ProductDetails.css";

export default function ProductDetails() {
  const location = useLocation();
  const navigate = useNavigate();
  const productFromState = location.state?.product;

  const [product, setProduct] = useState(productFromState);
  const [variants, setVariants] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch fresh product data with variants on component mount
  useEffect(() => {
    const fetchProductWithVariants = async () => {
      if (productFromState?._id) {
        try {
          setIsLoading(true);
          // Fetch the complete product with variants
          const response = await axios.get(`http://127.0.0.1:8000/inventory/${productFromState.product_name}`);
          if (response.data) {
            const productData = response.data;
            setProduct(productData);
            
            // Extract variants from the product
            if (productData.variants && Array.isArray(productData.variants)) {
              setVariants(productData.variants);
            } else {
              // If no variants array, create one from the main product data
              const mainVariant = {
                variant_id: "main",
                color: productData.color || "Not specified",
                size: productData.size || "Not specified",
                quantity: productData.quantity || 0,
                price_predicted: productData.price_predicted,
                price_modified: productData.price_modified,
                image_id: productData.image_id,
                date_added: productData.date_added
              };
              setVariants([mainVariant]);
            }
          }
        } catch (error) {
          console.error("Error fetching product:", error);
        } finally {
          setIsLoading(false);
        }
      }
    };

    fetchProductWithVariants();
  }, [productFromState]);

  const handleBack = () => {
    navigate(-1);
  };
  
  // Group variants by color and size for better display
  const groupedVariants = variants.reduce((acc, variant) => {
    const key = `${variant.color}-${variant.size}`;
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(variant);
    return acc;
  }, {});

  if (isLoading) {
    return (
      <div className="product-details-page glass-card" style={{ maxWidth: "800px", margin: "0 auto", padding: "2rem", textAlign: "center" }}>
        <div className="loading-spinner"></div>
        <p>Loading product details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="product-details-page glass-card" style={{ maxWidth: "600px", margin: "0 auto", padding: "2rem" }}>
        <h2>Product Not Found</h2>
        <p>Please select a product from the inventory.</p>
      </div>
    );
  }

  return (
    <div className="product-details-page glass-card">
      <div className="product-details-header">
        <button className="back-btn" onClick={handleBack}>← Back to Inventory</button>
        <h2>Product Details</h2>
      </div>

      <div className="product-details-content">
        {/* Main Product Info */}
        <div className="product-main-info">
          <div className="product-image-section">
            <img 
              src={product.image || "https://via.placeholder.com/400"} 
              alt={product.product_name} 
              className="product-main-image"
            />
          </div>

          <div className="product-basic-info">
            <h3 className="product-title">{product.product_name}</h3>
            <div className="product-meta">
              <p><strong>Type:</strong> {product.product_type}</p>
              {product.brand && <p><strong>Brand:</strong> {product.brand}</p>}
              <p><strong>Total Quantity:</strong> {product.quantity || 0}</p>
              <p><strong>Price Predicted:</strong> ${product.price_predicted?.toFixed(2) || "0.00"}</p>
              <p><strong>Price Modified:</strong> ${product.price_modified?.toFixed(2) || "0.00"}</p>
              {product.date_added && (
                <p><strong>Added:</strong> {new Date(product.date_added).toLocaleDateString()}</p>
              )}
            </div>
          </div>
        </div>

        {/* Variants Section */}
        <div className="variants-section">
          <h3>Product Variants</h3>
          <p className="variants-subtitle">Available colors, sizes, and quantities</p>

          {Object.keys(groupedVariants).length === 0 ? (
            <div className="no-variants">
              <p>No variants available for this product.</p>
            </div>
          ) : (
            <div className="variants-grid">
              {Object.entries(groupedVariants).map(([key, variantGroup]) => {
                const firstVariant = variantGroup[0];
                const totalQuantity = variantGroup.reduce((sum, v) => sum + (v.quantity || 0), 0);
                
                return (
                  <div key={key} className="variant-group">
                    <div className="variant-header">
                      <h4>
                        {firstVariant.color} - {firstVariant.size}
                      </h4>
                      <span className="total-quantity">Total: {totalQuantity}</span>
                    </div>
                    
                    <div className="variant-images">
                      {variantGroup.map((variant, index) => (
                        <div key={variant.variant_id} className="variant-item">
                          <div className="variant-image-container">
                            <img 
                              src={variant.image_id ? `http://127.0.0.1:8000/inventory/image/${variant.image_id}` : product.image} 
                              alt={`${firstVariant.color} ${firstVariant.size} variant ${index + 1}`}
                              className="variant-image"
                            />
                            <div className="variant-overlay">
                              <span className="variant-price">
                                ${variant.price_modified?.toFixed(2) || variant.price_predicted?.toFixed(2) || "0.00"}
                              </span>
                              <span className="variant-price">
                                ${variant.price_modified?.toFixed(2) || variant.price_predicted?.toFixed(2) || "0.00"}
                              </span>
                            </div>
                          </div>
                          
                          <div className="variant-details">
                            {/* Price Display - Read Only */}
                            <div className="variant-price-display">
                              <label>Price Predicted:</label>
                              <span className="price-value">
                                ${variant.price_predicted?.toFixed(2) || "0.00"}
                              </span>
                               <label>Price Modified:</label>
                              <span className="price-value">
                                ${variant.price_modified?.toFixed(2) || "0.00"}
                              </span>
                            </div>

                            {/* Quantity Display */}
                            <div className="variant-quantity">
                              <label>Quantity: {variant.quantity || 0}</label>
                            </div>
                            
                            <div className="variant-meta">
                              <small>Added: {new Date(variant.date_added).toLocaleDateString()}</small>
                      
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Color and Size Summary */}
        <div className="summary-section">
          <h3>Summary</h3>
          <div className="summary-grid">
            <div className="summary-item">
              <h4>Available Colors</h4>
              <div className="color-list">
                {[...new Set(variants.map(v => v.color))].map(color => (
                  <span key={color} className="color-tag">{color}</span>
                ))}
              </div>
            </div>
            
            <div className="summary-item">
              <h4>Available Sizes</h4>
              <div className="size-list">
                {[...new Set(variants.map(v => v.size))].map(size => (
                  <span key={size} className="size-tag">{size}</span>
                ))}
              </div>
            </div>
            
            <div className="summary-item">
              <h4>Price Range</h4>
              <div className="price-range">
                {variants.length > 0 && (
                  <>
                    <span>${Math.min(...variants.map(v => v.price_modified || v.price_predicted || 0)).toFixed(2)}</span>
                    <span> - </span>
                    <span>${Math.max(...variants.map(v => v.price_modified || v.price_predicted || 0)).toFixed(2)}</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}