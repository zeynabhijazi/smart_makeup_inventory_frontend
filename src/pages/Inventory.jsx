import React, { useEffect, useState } from "react";
import axios from "axios";
import ProductCard from "../components/ProductCard";
import "../styles/Inventory.css";

export default function Inventory() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fetchInventory = async () => {
      try {
        const res = await axios.get("http://127.0.0.1:8000/inventory/all");
        setProducts(res.data);
      } catch (err) {
        if (err.response) {
          console.error("Backend responded with error:", err.response.status, err.response.data);
        } else if (err.request) {
          console.error("No response from backend:", err.request);
        } else {
          console.error("Axios error:", err.message);
        }
      }
    };

    fetchInventory();
  }, []);

  return (
    <div className="inventory-page">
      <div className="products-grid">
        {products.map((prod) => (
          <ProductCard key={prod._id} product={prod} />
        ))}
      </div>
    </div>
  );
}
