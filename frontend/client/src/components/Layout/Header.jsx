import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import CategoryModel from "../Modal/CategoryModel";
import SearchModel from "../Modal/SearchModel";
import {
    Search,
    AlignJustify,
    Store,
    User,
    Heart,
    ShoppingCart,
    X,
} from "lucide-react";
import { assets } from "../../assets/image/assets";
const Header = () => {
    const isHomeRoute = useLocation().pathname === "/";

    const [isOpen, setIsOpen] = useState(false);
    const [isOpenSearch, setIsOpenSearch] = useState(true);
    const [showProfileMenu, setShowProfileMenu] = useState(false);

    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "null");

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/";
    };
    return (
        <div
            className={`w-full flex items-center justify-between px-6 py-5 md:px-16 lg:px-36 ${
                isHomeRoute ? "absolute top-0 left-0 z-50 " : ""
            }`}
        >
            <div className="flex items-center justify-between space-x-4">
                <Search
                    className="relative cursor-pointer w-[24px] h-[24px] lg:w-[34px] lg:h-[34px] "
                    onClick={() => setIsOpenSearch(!isOpenSearch)}
                />
                <div
                    className={`absolute top-[15px] z-100 w-full max-h-[570px] px-6 left-1/2 -translate-x-1/2 ${
                        isOpenSearch ? " hidden" : "block"
                    }`}
                >
                    <SearchModel />
                    <button
                        onClick={() => setIsOpenSearch(!isOpenSearch)}
                        className="flex items-center gap-2 rounded-4xl py-2 px-8 bg-[#E5E5E5] text-gray-600 mx-auto block mt-4 hover:text-white hover:bg-green-600 transition-colors duration-300"
                    >
                        <X />
                        Đóng
                    </button>
                </div>
                <AlignJustify
                    className="relative cursor-pointer w-[24px] h-[24px] lg:w-[34px] lg:h-[34px] "
                    onClick={() => setIsOpen(true)}
                />

                {isOpen && <CategoryModel onClose={() => setIsOpen(false)} />}
                <Store className="w-[24px] h-[24px] lg:w-[34px] lg:h-[34px]  max-md:hidden" />
            </div>
            <div>
                <Link to="/">
                    <img
                        src={assets.logo}
                        alt="Wolf Calie"
                        className="w-[100px] lg:w-40 h-full"
                    />
                </Link>
            </div>
            <div className="flex items-center justify-between space-x-4">
                {!token ? (
                    <Link to="/login">
                        <User className="w-[24px] h-[24px] lg:w-[34px] lg:h-[34px] max-md:hidden cursor-pointer" />
                    </Link>
                ) : (
                    <div className="relative">
                        <div 
                            className="w-[30px] h-[30px] rounded-full bg-green-600 text-white flex items-center justify-center font-bold cursor-pointer"
                            onClick={() => setShowProfileMenu(!showProfileMenu)}
                        >
                            {user?.name?.charAt(0) || "U"}
                        </div>
                        {showProfileMenu && (
                            <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-md shadow-lg py-1 z-50">
                                <div className="px-4 py-2 border-b border-gray-100 text-sm text-gray-700">
                                    Xin chào, <span className="font-semibold">{user?.name || "Bạn"}</span>
                                </div>
                                <button 
                                    onClick={handleLogout}
                                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-50 transition"
                                >
                                    Đăng xuất
                                </button>
                            </div>
                        )}
                    </div>
                )}

                <div className="relative cursor-pointer">
                    <Heart className="w-[24px] h-[24px] lg:w-[34px] lg:h-[34px] " />
                    <span className="absolute bottom-5 left-5 bg-green-500 text-white text-xs rounded-full px-2 py-1">
                        0
                    </span>
                </div>
                <div className="relative cursor-pointer">
                    <Link to={"/cart"}>
                        <ShoppingCart className="w-[24px] h-[24px] lg:w-[34px] lg:h-[34px] " />
                    </Link>
                    <span className="absolute bottom-5 left-5 bg-red-500 text-white text-xs rounded-full px-2 py-1">
                        0
                    </span>
                </div>
            </div>
        </div>
    );
};

export default Header;
