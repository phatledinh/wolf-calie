import Header from "./components/Layout/Header";
import { Route, Routes, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import Footer from "./components/Layout/Footer";
import DetailProduct from "./pages/DetailProduct";
import Category from "./pages/Category";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Login from "./pages/Login";
import Register from "./pages/Register";

const App = () => {
    const isAdminRoute = useLocation().pathname.startsWith("/admin");
    const isCheckoutRoute = useLocation().pathname === "/checkout";
    return (
        <>
            {!isAdminRoute && !isCheckoutRoute && <Header />}
            <Routes>
                <Route path="/" element={<Home />}></Route>
                <Route path="/category/:slug" element={<Category />}></Route>
                <Route
                    path="/detail-product/:slug"
                    element={<DetailProduct />}
                ></Route>
                <Route path="/cart" element={<Cart />}></Route>
                <Route path="/checkout" element={<Checkout />}></Route>
                <Route path="/login" element={<Login />}></Route>
                <Route path="/register" element={<Register />}></Route>
            </Routes>
            {!isAdminRoute && !isCheckoutRoute && <Footer />}
        </>
    );
};

export default App;
