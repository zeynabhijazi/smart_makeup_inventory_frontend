import React, { useState } from "react";
import axios from "axios";
import "../styles/Style.css"; 
import UploadCard from "../components/UploadCard";
import "../styles/Upload.css";

export default function Upload() {
  const [file, setFile] = useState(null);
  const [product, setProduct] = useState(null);
  const [predictedPrice, setPredictedPrice] = useState(null);
  const [modifiedPrice, setModifiedPrice] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [preview, setPreview] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');
  const [priceError, setPriceError] = useState('');
  const [productExists, setProductExists] = useState(false);
  const [existingProduct, setExistingProduct] = useState(null);
  
  const [color, setColor] = useState('');
  const [size, setSize] = useState('');
  const [extractedBrand, setExtractedBrand] = useState('');
  const [extractedProductType, setExtractedProductType] = useState('');
  const [lowConfidence, setLowConfidence] = useState(false);
  const [showManualClassification, setShowManualClassification] = useState(false);
  const [manualProductType, setManualProductType] = useState('');
  const [manualBrand, setManualBrand] = useState('');
  const [originalClassification, setOriginalClassification] = useState(null);

  // Manually defined product types and brands based on class_names
  const availableProductTypes = [
    "Compact Powder",
    "Eyebrow Gel",
    "Lipstick",
    "bronzer",
    "brush",
    "concealer",
    "foundation",
    "highlighter",
    "lip liner",
    "lip gloss",
    "makeup remover",
    "mascara",
    "nail polish",
    "powder blush",
    "stick blush"
  ];

  const availableBrands = [
    "fit me",
    "kiko",
    "sephora",
    "ruby rose",
    "benefit",
    "mac",
    "maybelline",
    "yves saint laurent",
    "essence",
    "loreal paris",
    "nyx",
    "tarte",
    "dior",
    "bourjois",
    "flormar",
    "garnier",
    "la roche posay",
    "nivea",
    "too faced",
    "dali",
    "essie",
    "yves morel",
    "nars",
    "milk",
    "revolution"
  ];

  const handleFileSelect = (file) => {
    setFile(file);
    setPreview(URL.createObjectURL(file));
    setProduct(null);
    setPredictedPrice(null);
    setModifiedPrice(null);
    setProductExists(false);
    setExistingProduct(null);
    setColor('');
    setSize('');
    setPriceError('');
    setLowConfidence(false);
    setShowManualClassification(false);
    setManualProductType('');
    setManualBrand('');
    setOriginalClassification(null);
  };

  // Function to extract brand and product type from class name
  const extractBrandAndType = (className) => {
    const firstUnderscoreIndex = className.indexOf("_");

    if (firstUnderscoreIndex !== -1) {
      const productType = className.substring(0, firstUnderscoreIndex);
      const brand = className.substring(firstUnderscoreIndex + 1);

      return {
        productType: productType.trim(),
        brand: brand.trim()
      };
    }

    return {
      productType: className.trim(),
      brand: "Unknown"
    };
  };


  const handleUpload = async () => {
    if (!file) return alert("Select a file first");

    setIsProcessing(true);
    setProcessingStep('classifying');
    setPriceError('');

    const formData = new FormData();
    formData.append("file", file);

    try {
      const classifyRes = await axios.post("http://127.0.0.1:8000/classify/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (classifyRes.data.error) {
        alert(`Classification error: ${classifyRes.data.error}`);
        setIsProcessing(false);
        setProcessingStep('');
        return;
      }

      const predictedType = classifyRes.data.predicted_type;
      const imageId = classifyRes.data.image_id;
      const confidence = classifyRes.data.confidence;
      const isLowConfidence = classifyRes.data.low_confidence;

      setLowConfidence(isLowConfidence);

      if (isLowConfidence) {
        // For low confidence, don't set product yet
        setOriginalClassification({
          predictedType: predictedType,
          confidence: confidence
        });
        // Don't create product data, just show manual classification
        setIsProcessing(false);
        setProcessingStep('');
        return;
      }

      // Extract brand and product type from the classified name
      const { productType, brand } = extractBrandAndType(predictedType);
      
      setExtractedBrand(brand);
      setExtractedProductType(productType);

      // Use the actual predicted class name as product name
      const productName = `${productType} - ${brand}`;

      // Create product with image reference
      const productData = { 
        product_name: productName, 
        product_type: productType,
        brand: brand,
        image_id: imageId,
        image: `http://127.0.0.1:8000/inventory/image/${imageId}`,
        confidence: confidence,
        original_prediction: predictedType
      };

      setProduct(productData);
      
      // Store original classification for reference
      setOriginalClassification({
        productType,
        brand,
        confidence
      });

      setPredictedPrice(null);
      setModifiedPrice(null);
      setProductExists(false);
      setExistingProduct(null);

    } catch (err) {
      console.error(err);
      alert("Error uploading/classifying image");
    } finally {
      setIsProcessing(false);
      setProcessingStep('');
    }
  };

  const handleManualClassification = () => {
    if (!manualProductType || !manualBrand) {
      alert("Please select both product type and brand");
      return;
    }

    // Create product data from manual selection
    const productName = `${manualProductType} - ${manualBrand}`;
    const productData = {
      product_name: productName,
      product_type: manualProductType,
      brand: manualBrand,
      image_id: product?.image_id || originalClassification?.imageId,
      image: product?.image,
      confidence: 1.0,
      manually_classified: true,
      original_prediction: originalClassification?.predictedType || "Unknown"
    };

    setProduct(productData);
    setExtractedBrand(manualBrand);
    setExtractedProductType(manualProductType);
    setShowManualClassification(false);
    setLowConfidence(false);
    setPredictedPrice(null);
    setModifiedPrice(null);
    setProductExists(false);
    setExistingProduct(null);
  };

  const handleRetryClassification = () => {
    // Completely reset for a new upload
    setPreview(null);
    setFile(null);
    setProduct(null);
    setPredictedPrice(null);
    setModifiedPrice(null);
    setProductExists(false);
    setExistingProduct(null);
    setColor('');
    setSize('');
    setPriceError('');
    setLowConfidence(false);
    setShowManualClassification(false);
    setManualProductType('');
    setManualBrand('');
    setOriginalClassification(null);
  };

  const handleEditClassification = () => {
    setManualProductType(product.product_type);
    setManualBrand(product.brand);
    setShowManualClassification(true);
  };

  const handleCancelManualClassification = () => {
    setShowManualClassification(false);
    setManualProductType('');
    setManualBrand('');
  };

  const handleCheckProduct = async () => {
    if (!product) {
      alert("Please upload and classify an image first");
      return;
    }

    if (!color || !size) {
      alert("Please enter both color and size");
      return;
    }

    setIsProcessing(true);
    setProcessingStep('checking_database');
    setPriceError('');

    try {
      // First check if this exact product exists (type + brand + color + size)
      const checkRes = await axios.post("http://127.0.0.1:8000/inventory/check-product", {
        product_type: product.product_type,
        brand: product.brand,
        color: color.toLowerCase(),
        size: size.toLowerCase()
      });

      if (checkRes.data.exists) {
        // Product exists - no price prediction needed
        setProductExists(true);
        setExistingProduct(checkRes.data.product);
        setPredictedPrice(null);
        setModifiedPrice(null);
      } else {
        // Product doesn't exist - predict price
        setProductExists(false);
        setExistingProduct(null);
        setProcessingStep('predicting_price');
        
        const priceRes = await axios.post("http://127.0.0.1:8000/price/", {
          product_type: product.product_type,
          brand: product.brand,
          color: color.toLowerCase(),
          size: size.toLowerCase(),
        });

        if (priceRes.data.error) {
          setPriceError(priceRes.data.error);
        } else {
          setPredictedPrice(priceRes.data.predicted_price);
          setModifiedPrice(null);
        }
      }

    } catch (err) {
      console.error(err);
      setPriceError("Error checking product or predicting price");
    } finally {
      setIsProcessing(false);
      setProcessingStep('');
    }
  };

  const handleAddToInventory = async () => {
    if (!product) return;

    if (!color || !size) {
      alert("Please enter both color and size");
      return;
    }

    if (productExists) {
      // Add to existing product - no price needed
      try {
        const addData = {
          product_type: product.product_type,
          brand: product.brand,
          color: color,
          size: size,
          quantity: quantity
        };

        const addRes = await axios.post("http://127.0.0.1:8000/inventory/add-to-existing", addData);
        
        alert(addRes.data.status);
        
        if (!addRes.data.error) {
          handleFinish();
        }
      } catch (err) {
        console.error(err);
        alert("Error adding to existing product");
      }
    } else {
      // New product - price required
      if (!predictedPrice) {
        alert("Please check product first");
        return;
      }

      try {
        const productData = {
          ...product,
          quantity: quantity,
          date_added: new Date().toISOString(),
          color: color,
          size: size,
          price_predicted: predictedPrice,
          price_modified: modifiedPrice || predictedPrice
        };

        const addRes = await axios.post("http://127.0.0.1:8000/inventory/add-product", productData);
        
        alert(addRes.data.status);
        
        if (!addRes.data.error) {
          handleFinish();
        }
      } catch (err) {
        console.error(err);
        alert("Error adding product");
      }
    }
  };

  const handleFinish = () => {
    // Completely reset the form
    setPreview(null);
    setFile(null);
    setProduct(null);
    setPredictedPrice(null);
    setModifiedPrice(null);
    setProductExists(false);
    setExistingProduct(null);
    setColor('');
    setSize('');
    setPriceError('');
    setQuantity(1);
    setLowConfidence(false);
    setShowManualClassification(false);
    setManualProductType('');
    setManualBrand('');
    setOriginalClassification(null);
  };

  const handleRemovePreview = () => {
    // Revoke the object URL to prevent memory leaks
    if (preview) {
      URL.revokeObjectURL(preview);
    }
    
    setPreview(null);
    setFile(null);
    setProduct(null);
    setPredictedPrice(null);
    setModifiedPrice(null);
    setProductExists(false);
    setExistingProduct(null);
    setColor('');
    setSize('');
    setPriceError('');
    setQuantity(1);
    setLowConfidence(false);
    setShowManualClassification(false);
    setManualProductType('');
    setManualBrand('');
    setOriginalClassification(null);
  };

  return (
    <div className="upload-page-container">
      <UploadCard
        preview={preview}
        onFileSelect={handleFileSelect}
        onRemovePreview={handleRemovePreview}
        onUpload={handleUpload}
        isProcessing={isProcessing}
        processingStep={processingStep}
      />

      {isProcessing && (
        <div className="processing-indicator glass-card">
          <div className="processing-spinner"></div>
          <h3>Processing</h3>
          <p>
            {processingStep === 'classifying' && 'Classifying product type...'}
            {processingStep === 'checking_database' && 'Checking if product exists...'}
            {processingStep === 'predicting_price' && 'Predicting price...'}
            {!processingStep && 'Processing...'}
          </p>
        </div>
      )}

      {/* Low Confidence Warning - Show this INSTEAD of classification results */}
      {lowConfidence && !showManualClassification && !product?.manually_classified && (
        <div className="low-confidence-warning glass-card">
          <div className="warning-header">
            <span className="warning-icon">⚠️</span>
            <h3>Low Confidence Detection</h3>
          </div>
          <p>This doesn't appear to be a product in our inventory (confidence: {(originalClassification?.confidence * 100).toFixed(2)}%).</p>
          <p className="warning-subtext">Please classify manually or try a different image.</p>
          <div className="warning-actions">
            <button onClick={handleRetryClassification} className="retry-btn">
              Try Different Image
            </button>
            <button 
              onClick={() => {
                // Extract the predicted type from original classification
                if (originalClassification?.predictedType) {
                  const { productType, brand } = extractBrandAndType(originalClassification.predictedType);
                  setManualProductType(productType);
                  setManualBrand(brand);
                }
                setShowManualClassification(true);
              }} 
              className="manual-classify-btn"
            >
              Classify Manually
            </button>
          </div>
        </div>
      )}

      {/* Manual Classification Form - Show when user chooses to classify manually */}
      {showManualClassification && (
        <div className="manual-classification glass-card">
          <h3>Manual Classification</h3>
          <p>Please select the correct product type and brand from our available categories:</p>
          
          <div className="input-group">
            <label htmlFor="product-type">Product Type:</label>
            <select
              id="product-type"
              value={manualProductType}
              onChange={(e) => setManualProductType(e.target.value)}
              className="input-field"
              style={{ color: 'black' }}
            >
              <option value="">Select Product Type</option>
              {availableProductTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            <small className="select-help">
              {availableProductTypes.length} product types available
            </small>
          </div>

          <div className="input-group">
            <label htmlFor="brand">Brand:</label>
            <select
              id="brand"
              value={manualBrand}
              onChange={(e) => setManualBrand(e.target.value)}
              className="input-field"
              style={{ color: 'black' }}
            >
              <option value="">Select Brand</option>
              {availableBrands.map(brand => (
                <option key={brand} value={brand}>{brand}</option>
              ))}
            </select>
            <small className="select-help">
              {availableBrands.length} brands available
            </small>
          </div>

          <div className="manual-actions">
            <button onClick={handleManualClassification} className="confirm-btn">
              Confirm Classification
            </button>
            <button onClick={handleCancelManualClassification} className="cancel-btn">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Show classification results ONLY when NOT low confidence */}
      {product && !lowConfidence && !showManualClassification && !isProcessing && (
        <div className="results-container glass-card">
          <div className="classification-header">
            <h3>Classification Results</h3>
            <button 
              onClick={handleEditClassification}
              className="edit-classification-btn"
              title="Edit classification"
            >
              ✏️ Edit
            </button>
          </div>
          
          <div className="result-details">
            <p>
              <strong>Product Type:</strong> {extractedProductType}
            </p>
            <p>
              <strong>Brand:</strong> {extractedBrand}
            </p>
            {product.confidence && !product.manually_classified && (
              <p><strong>Confidence:</strong> {(product.confidence * 100).toFixed(2)}%</p>
            )}
            {product.manually_classified && (
              <p className="manual-badge">✓ Manually Classified</p>
            )}
          </div>

          {/* Product Exists in Inventory */}
          {productExists ? (
            <div className="existing-product-section">
              <div className="exists-info">
                <h4>✅ Product Already in Inventory</h4>
                <p>This exact product (type, brand, color, size) exists. You can only add quantity.</p>
                {existingProduct && (
                  <div className="existing-product-details">
                    <p><strong>Color:</strong> {existingProduct.color}</p>
                    <p><strong>Size:</strong> {existingProduct.size}</p>
                    <p><strong>Current Quantity:</strong> {existingProduct.quantity || 0}</p>
                    <p><strong>Price:</strong> ${existingProduct.price_modified?.toFixed(2) || existingProduct.price_predicted?.toFixed(2) || 'N/A'}</p>
                  </div>
                )}
              </div>

              <div className="quantity-section">
                <label htmlFor="quantity">Quantity to Add:</label>
                <input
                  id="quantity"
                  type="number"
                  value={quantity}
                  min="1"
                  onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                  className="quantity-input"
                />
              </div>

              <button 
                onClick={handleAddToInventory}
                className="add-to-inventory-btn"
              >
                Add Quantity to Existing Product
              </button>
            </div>
          ) : predictedPrice ? (
            /* New Product - After Price Prediction */
            <div className="new-product-section">
              <div className="new-product-info">
                <h4>🆕 New Product</h4>
                <p>This product will be added to inventory with the details below.</p>
              </div>

              <div className="product-summary">
                <p><strong>Color:</strong> {color}</p>
                <p><strong>Size:</strong> {size}</p>
              </div>

              <div className="price-section">
                <div className="predicted-price">
                  <p><strong>Predicted Price:</strong> ${predictedPrice.toFixed(2)}</p>
                </div>
                
                <div className="input-group">
                  <label htmlFor="modified-price">
                    Modified Price (optional):
                    <small>Leave empty to use predicted price</small>
                  </label>
                  <input
                    id="modified-price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={modifiedPrice || ''}
                    onChange={(e) => setModifiedPrice(e.target.value ? parseFloat(e.target.value) : null)}
                    placeholder={`Default: ${predictedPrice.toFixed(2)}`}
                    className="price-input"
                  />
                </div>

                <div className="quantity-section">
                  <label htmlFor="quantity">Quantity:</label>
                  <input
                    id="quantity"
                    type="number"
                    value={quantity}
                    min="1"
                    onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                    className="quantity-input"
                  />
                </div>

                <button 
                  onClick={handleAddToInventory}
                  className="add-to-inventory-btn"
                >
                  Add to Inventory
                </button>
              </div>
            </div>
          ) : (
            /* Initial Form - Enter Color and Size */
            <div className="new-product-section">
              <div className="new-product-info">
                <h4>📝 Product Details</h4>
                <p>Enter color and size to check if this product exists or predict price.</p>
              </div>

              <div className="input-section">
                <div className="input-group">
                  <label htmlFor="color">Color:</label>
                  <input
                    id="color"
                    type="text"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    placeholder="e.g., almond, ivory, nude"
                    className="input-field"
                    required
                  />
                </div>

                <div className="input-group">
                  <label htmlFor="size">Size:</label>
                  <input
                    id="size"
                    type="text"
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                    placeholder="e.g., 6g, 12g, 30ml, small, medium, large"
                    className="input-field"
                    required
                  />
                </div>

                <button 
                  onClick={handleCheckProduct}
                  className="check-product-btn"
                  disabled={!color.trim() || !size.trim()}
                >
                  Check Product
                </button>

                {priceError && (
                  <div className="error-message">
                    {priceError}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}