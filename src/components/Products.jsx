import React, { useState, useEffect } from "react";
import "./ProductCard.css";

const Products = () => {
  const [data, setData] = useState([]);
  const [filter, setFilter] = useState(data);
  const [loading, setLoading] = useState(false);
  let componentMounted = true;

  const addProduct = (product, selectedVariant = null) => {
    console.log('Adding to cart:', { ...product, selectedVariant });
  };

  useEffect(() => {
    const getProducts = async () => {
      setLoading(true);
      const response = await fetch("https://fakestoreapi.com/products/");
      if (componentMounted) {
        const products = await response.json();
        const productsWithVariants = products.map(product => ({
          ...product,
          variants: getVariantsForCategory(product.category),
          inStock: Math.random() > 0.1 
        }));
        setData(productsWithVariants);
        setFilter(productsWithVariants);
        setLoading(false);
      }

      return () => {
        componentMounted = false;
      };
    };

    getProducts();
  }, []);

  // Mock variant generator based on category
  const getVariantsForCategory = (category) => {
    switch (category) {
      case "men's clothing":
      case "women's clothing":
        return [
          { id: 1, name: "Small", value: "S" },
          { id: 2, name: "Medium", value: "M" },
          { id: 3, name: "Large", value: "L" },
          { id: 4, name: "X-Large", value: "XL" }
        ];
      case "jewelery":
        return [
          { id: 1, name: "Silver", value: "silver" },
          { id: 2, name: "Gold", value: "gold" },
          { id: 3, name: "Rose Gold", value: "rose-gold" }
        ];
      case "electronics":
        return [
          { id: 1, name: "Standard", value: "standard" },
          { id: 2, name: "Premium", value: "premium" }
        ];
      default:
        return [{ id: 1, name: "Standard", value: "standard" }];
    }
  };

  const LoadingSkeleton = () => {
    return (
      <div className="grid-container">
        {[1, 2, 3, 4, 5, 6].map(i => (
          <div key={i} className="product-card loading">
            <div className="image-placeholder"></div>
            <div className="content-placeholder">
              <div className="title-placeholder"></div>
              <div className="price-placeholder"></div>
              <div className="variant-placeholder"></div>
              <div className="button-placeholder"></div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const filterProduct = (cat) => {
    const updatedList = data.filter((item) => item.category === cat);
    setFilter(updatedList);
  };

  const ProductCard = ({ product }) => {
    const [selectedVariant, setSelectedVariant] = useState(product.variants[0]);
    const [isHovered, setIsHovered] = useState(false);

    return (
      <div
        className="product-card"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="image-container">
          <img
            src={product.image}
            alt={product.title}
            className="product-image"
          />
          {!product.inStock && <div className="out-of-stock-badge">Out of Stock</div>}
        </div>

        <div className="product-info">
          <h3 className="product-title">
            {product.title.length > 50
              ? `${product.title.substring(0, 50)}...`
              : product.title
            }
          </h3>

          <div className="price-section">
            <span className="price">${product.price}</span>
            {product.originalPrice && (
              <span className="original-price">${product.originalPrice}</span>
            )}
          </div>

          <div className="variant-section">
            <label className="variant-label">
              {product.category === "men's clothing" || product.category === "women's clothing"
                ? "Size:"
                : product.category === "jewelery"
                  ? "Color:"
                  : "Type:"}
            </label>
            <select
              value={selectedVariant.value}
              onChange={(e) => {
                const variant = product.variants.find(v => v.value === e.target.value);
                setSelectedVariant(variant);
              }}
              className="variant-select"
              disabled={!product.inStock}
            >
              {product.variants.map(variant => (
                <option key={variant.id} value={variant.value}>
                  {variant.name}
                </option>
              ))}
            </select>
          </div>

          <div className="action-buttons">
            {product.inStock ? (
              <>
                <a
                  href={`/product/${product.id}`}
                  className="btn btn-secondary"
                >
                  View Details
                </a>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    // Mock toast for demo
                    console.log("Added to cart");
                    addProduct(product, selectedVariant);
                  }}
                >
                  Add to Cart
                </button>
              </>
            ) : (
              <button className="btn btn-disabled" disabled>
                Out of Stock
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  const ShowProducts = () => {
    return (
      <>
        <div className="filter-buttons">
          <button
            className={`filter-btn ${filter === data ? 'active' : ''}`}
            onClick={() => setFilter(data)}
          >
            All
          </button>
          <button
            className="filter-btn"
            onClick={() => filterProduct("men's clothing")}
          >
            Men's Clothing
          </button>
          <button
            className="filter-btn"
            onClick={() => filterProduct("women's clothing")}
          >
            Women's Clothing
          </button>
          <button
            className="filter-btn"
            onClick={() => filterProduct("jewelery")}
          >
            Jewelry
          </button>
          <button
            className="filter-btn"
            onClick={() => filterProduct("electronics")}
          >
            Electronics
          </button>
        </div>

        <div className="grid-container">
          {filter.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </>
    );
  };

  return (
    <>
      <div className="products-container">
        <h1 className="page-title">Latest Products</h1>
        <p className="page-subtitle">Discover our curated collection of premium items</p>

        {loading ? <LoadingSkeleton /> : <ShowProducts />}
      </div>
    </>
  );
};

export default Products;