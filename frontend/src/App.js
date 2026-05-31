import React, { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const [user, setUser] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [loginUser, setLoginUser] = useState({
    email: "",
    password: ""
  });

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);

  const handleRegisterChange = (e) => {
    setUser({
      ...user,
      [e.target.name]: e.target.value
    });
  };

  const handleLoginChange = (e) => {
    setLoginUser({
      ...loginUser,
      [e.target.name]: e.target.value
    });
  };

  const register = async () => {
    const res = await axios.post("http://localhost:5000/register", user);
    alert(res.data.message);
  };

  const login = async () => {
    const res = await axios.post("http://localhost:5000/login", loginUser);
    alert(res.data.message);

    if (res.data.message === "Login successful") {
      setIsLoggedIn(true);
    }
  };

  const getProducts = async () => {
    const res = await axios.get(
      `http://localhost:5000/products?search=${search}`
    );
    setProducts(res.data);
  };

  useEffect(() => {
    getProducts();
  }, [search]);

  const addToCart = (product) => {
    setCart([...cart, product]);
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.price, 0);

  const placeOrder = async () => {
    const res = await axios.post("http://localhost:5000/orders", {
      customerName: loginUser.email,
      items: cart,
      total: totalAmount
    });

    alert(res.data.message);
    setCart([]);
    getOrders();
  };

  const getOrders = async () => {
    const res = await axios.get("http://localhost:5000/orders");
    setOrders(res.data);
  };

  return (
    <div className="App">
      <h1>Online Shopping System</h1>

      {!isLoggedIn ? (
        <div className="auth-container">
          <div className="box">
            <h2>Register</h2>

            <input
              type="text"
              name="name"
              placeholder="Enter Name"
              value={user.name}
              onChange={handleRegisterChange}
            />

            <input
              type="email"
              name="email"
              placeholder="Enter Email"
              value={user.email}
              onChange={handleRegisterChange}
            />

            <input
              type="password"
              name="password"
              placeholder="Enter Password"
              value={user.password}
              onChange={handleRegisterChange}
            />

            <button onClick={register}>Register</button>
          </div>

          <div className="box">
            <h2>Login</h2>

            <input
              type="email"
              name="email"
              placeholder="Enter Email"
              value={loginUser.email}
              onChange={handleLoginChange}
            />

            <input
              type="password"
              name="password"
              placeholder="Enter Password"
              value={loginUser.password}
              onChange={handleLoginChange}
            />

            <button onClick={login}>Login</button>
          </div>
        </div>
      ) : (
        <>
          <input
            className="search"
            type="text"
            placeholder="Search products"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <h2>Product Listing</h2>

          <div className="products">
            {products.map((product) => (
              <div className="card" key={product._id}>
                <img src={product.image} alt={product.name} />

                <h3>{product.name}</h3>
                <p>{product.description}</p>
                <h4>₹{product.price}</h4>

                <button onClick={() => addToCart(product)}>
                  Add to Cart
                </button>
              </div>
            ))}
          </div>

          <h2>Cart</h2>

          <div className="cart">
            {cart.map((item, index) => (
              <p key={index}>
                {item.name} - ₹{item.price}
              </p>
            ))}

            <h3>Total: ₹{totalAmount}</h3>

            <button onClick={placeOrder}>Place Order</button>
          </div>

          <h2>Order Management</h2>

          <button onClick={getOrders}>View Orders</button>

          {orders.map((order) => (
            <div className="order" key={order._id}>
              <p>Customer: {order.customerName}</p>
              <p>Total: ₹{order.total}</p>
              <p>Status: {order.status}</p>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

export default App;