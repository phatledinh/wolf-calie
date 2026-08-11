import { useState, useEffect } from "react";
import { useMediaQuery } from "react-responsive";
import { Link } from "react-router-dom";

import Banner from "../components/Banner";
import PromoMarquee from "../components/Marquee";
import CountdownTimer from "../components/CountdownTimer";
import { ChevronRight } from "lucide-react";
import CardProduct from "../components/CardProduct";
import ScrollbarSlide from "../components/ScrollbarSlide";
import Marquee from "react-fast-marquee";
import Button from "../components/Button";

import { assets } from "../assets/image/assets";
import SessionProduct from "../components/SessionProduct";

import { getHomeData } from "../services/homeApi";

const Home = () => {
    const [active, setActive] = useState(0);
    const isLargeScreen = useMediaQuery({ minWidth: 1024 });
    const isMediumScreen = useMediaQuery({ minWidth: 600 });
    const [homeData, setHomeData] = useState({
        flashSaleProducts: [],
        collections: {
            poloProducts: [],
            peacefulProducts: [],
            sportProducts: [],
        },
        popularItems: [],
        newArrivals: [],
        kidsItems: [],
    });
    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await getHomeData();
                console.log(res);
                setHomeData(res);
            } catch (error) {
                console.error("Error fetching home-data:", error);
            }
        };
        fetchData();
    }, []);

    return (
        <div>
            <Banner
                images={
                    isMediumScreen
                        ? ["slide_1", "slide_2"]
                        : ["slide_1_mb", "slide_2_mb"]
                }
            />
            <PromoMarquee />
            <>
                <div className="container mx-auto px-14 py-8 bg-orange-300">
                    <div className="flex flex-col md:flex-row gap-8 items-center pb-4 justify-between md:px-30 lg:px-12">
                        <img src={assets.FlashSale} alt="" />
                        <CountdownTimer />
                        <button className="flex items-center bg-white text-red-700 text-2xl font-medium px-4 py-2 rounded-full hover:bg-red-700 hover:text-white transition-colors duration-300 max-lg:hidden">
                            Xem tất cả <ChevronRight />
                        </button>
                    </div>
                    <div className="grid grid-cols-2 lg:grid-cols-5 lg:mx-12 bg-white rounded-2xl pe-2">
                        {homeData?.flashSaleProducts?.map((product) => (
                            <CardProduct key={product.id} product={product} />
                        ))}
                    </div>
                </div>
                <div className="container mx-auto px-14">
                    <div className="flex flex-col lg:flex-row items-center justify-between mt-8 md:px-30 lg:px-12">
                        <h4 className="text-3xl text-gray-800 font-medium">
                            Bộ sưu tập
                        </h4>
                        <div className="flex border-b border-gray-300 text-[18px] max-md:gap-1 max-md:text-[20px] max-md:mt-3 max-md:w-3/2 max-md:justify-center justify-between">
                            {[
                                "Polo Cool 2025",
                                "Peaceful",
                                "Sport Nhẹ tênh",
                            ].map((title, index) => (
                                <button
                                    key={index}
                                    onClick={() => setActive(index)}
                                    className={`px-4 py-2 -mb-px text-[16px] font-medium border-b-2 transition ${
                                        active === index
                                            ? "text-gray-500 border-gray-500"
                                            : "text-gray-800 border-transparent hover:text-gray-800 hover:border-gray-800"
                                    }`}
                                >
                                    {title}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="mt-4 md:px-30 lg:px-12">
                        {active === 0 && (
                            <div className="grid grid-cols-12">
                                <div className="col-span-12 lg:col-span-4">
                                    <img
                                        src={assets.polo}
                                        alt=""
                                        className="rounded-2xl w-full max-w-[420px] h-auto mx-auto mt-4 mb-4"
                                    />
                                </div>
                                <div className="col-span-12 lg:col-span-8">
                                    <ScrollbarSlide
                                        item={isMediumScreen ? 3 : 2}
                                        total={4}
                                        type={false}
                                        products={
                                            homeData?.collections?.poloProducts
                                        }
                                    />
                                </div>
                            </div>
                        )}
                        {active === 1 && (
                            <div>
                                <div className="grid grid-cols-12">
                                    <div className="col-span-12 lg:col-span-4">
                                        <img
                                            src={assets.jean}
                                            alt=""
                                            className="rounded-2xl w-full max-w-[420px] h-auto mx-auto mt-4 mb-4"
                                        />
                                    </div>
                                    <div className="col-span-12 lg:col-span-8">
                                        <ScrollbarSlide
                                            item={isLargeScreen ? 3 : 2}
                                            total={4}
                                            type={false}
                                            products={
                                                homeData?.collections
                                                    ?.peacefulProducts
                                            }
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                        {active === 2 && (
                            <div>
                                <div className="grid grid-cols-12">
                                    <div className="col-span-12 lg:col-span-4">
                                        <img
                                            src={assets.sport}
                                            alt=""
                                            className="rounded-2xl w-full max-w-[420px] h-auto mx-auto mt-4 mb-4"
                                        />
                                    </div>
                                    <div className="col-span-12 lg:col-span-8">
                                        <ScrollbarSlide
                                            item={isLargeScreen ? 3 : 2}
                                            total={4}
                                            type={false}
                                            products={
                                                homeData?.collections
                                                    ?.sportProducts
                                            }
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-12 gap-2 mt-4 md:px-30 lg:px-12">
                        <div className="col-span-4 max-md:col-span-6">
                            <img
                                src={assets.banner_1}
                                alt=""
                                className="rounded-2xl w-full max-w-[420px] h-auto mx-auto mt-4 mb-4 hover:scale-105 transition-transform duration-300  "
                            />
                        </div>
                        <div className="col-span-4 max-md:hidden">
                            <img
                                src={assets.banner_2}
                                alt=""
                                className="rounded-2xl w-full max-w-[420px] h-auto mx-auto mt-4 mb-4 hover:scale-105 transition-transform duration-300"
                            />
                        </div>
                        <div className="col-span-4 max-md:col-span-6">
                            <img
                                src={assets.banner_3}
                                alt=""
                                className="rounded-2xl w-full max-w-[420px] h-auto mx-auto mt-4 mb-4 hover:scale-105 transition-transform duration-300"
                            />
                        </div>
                    </div>
                    <div className="mt-4 md:px-30 lg:px-12">
                        <h4 className="text-3xl max-md:text-[24px] max-md:text-center font-medium hover:text-red-800 transition-colors duration-300">
                            Được yêu thích nhất
                        </h4>
                        <SessionProduct
                            image={isLargeScreen ? "banner_4" : "banner_4_mb"}
                            grid_total={10}
                            grid_banner={4}
                            grid_item={isLargeScreen ? 8 : 0}
                            products={homeData?.popularItems}
                        />
                        {!isLargeScreen && (
                            <ScrollbarSlide
                                item={2}
                                total={8}
                                type={false}
                                products={homeData?.popularItems}
                            />
                        )}
                        <Button />
                    </div>

                    <div className="flex flex-col lg:flex-row max-md:items-center items-center justify-between mt-8 md:px-30 lg:px-12">
                        <h4 className="text-3xl max-md:text-[24px] max-md:text-center font-medium hover:text-red-800 transition-colors duration-300">
                            Hàng mới về
                        </h4>
                        <div className="flex gap-7 text-[18px] max-md:gap-5 max-md:text-[20px] max-md:mt-3 justify-between items-center">
                            <Link to="/" className="hover:text-red-500">
                                Nam
                            </Link>
                            <Link to="/" className="hover:text-red-500">
                                Nữ
                            </Link>
                            <Link to="/" className="hover:text-red-500">
                                Trẻ em
                            </Link>
                            <Link to="/" className="hover:text-red-500">
                                Giày dép
                            </Link>
                        </div>
                    </div>
                    <div className="mt-4 md:px-30 lg:px-12">
                        <ScrollbarSlide
                            item={isLargeScreen ? 5 : 2}
                            total={6}
                            type={false}
                            products={homeData?.newArrivals}
                        />
                    </div>
                    <Button />

                    <div className="mt-4 md:px-30 lg:px-12">
                        <div className="flex flex-col lg:flex-row items-center justify-between mt-8 md:px-30 lg:px-12">
                            <h4 className="text-3xl text-gray-800 font-medium">
                                Dành cho bé
                            </h4>
                            <div className="flex gap-7 text-[18px] max-md:gap-5 max-md:text-[20px] max-md:mt-3 max-md:w-3/2 max-md:justify-center justify-between">
                                <Link to="/" className="hover:text-red-500">
                                    Áo khoác
                                </Link>
                                <Link to="/" className="hover:text-red-500">
                                    Áo
                                </Link>
                                <Link to="/" className="hover:text-red-500">
                                    Quần
                                </Link>
                                <Link to="/" className="hover:text-red-500">
                                    Đồ mặc trong
                                </Link>
                            </div>
                        </div>
                        {isMediumScreen ? (
                            <>
                                <SessionProduct
                                    image={"banner_5"}
                                    grid_total={9}
                                    grid_banner={3}
                                    grid_item={3}
                                    index={0}
                                    products={homeData?.kidsItems}
                                />
                                <SessionProduct
                                    image={"banner_6"}
                                    grid_total={9}
                                    grid_banner={3}
                                    grid_item={6}
                                    index={3}
                                    products={homeData?.kidsItems}
                                />
                            </>
                        ) : (
                            <>
                                <div className="grid grid-cols-10 gap-2">
                                    <div className="col-span-5">
                                        <SessionProduct
                                            image={"banner_5"}
                                            grid_total={9}
                                            grid_banner={3}
                                        />
                                    </div>
                                    <div className="col-span-5">
                                        <SessionProduct
                                            image={"banner_6"}
                                            grid_total={9}
                                            grid_banner={3}
                                        />
                                    </div>
                                </div>
                                <ScrollbarSlide
                                    item={2}
                                    total={6}
                                    type={false}
                                    products={homeData?.kidsItems}
                                />
                            </>
                        )}
                        <Button />
                    </div>

                    <div className="py-8 md:px-30 lg:px-12">
                        <h4 className="text-3xl max-md:text-[24px] max-md:text-center font-medium hover:text-red-800 transition-colors duration-300">
                            Lookbook
                        </h4>
                        <div className="grid grid-cols-10 gap-2">
                            <div className="col-span-2 max-md:col-span-5">
                                <img
                                    src={assets.lookbook_1}
                                    alt=""
                                    className="rounded-2xl w-full h-auto mx-auto mt-4 hover:scale-105 transition-transform duration-300"
                                />
                            </div>
                            <div className="col-span-2 max-md:col-span-5">
                                <img
                                    src={assets.lookbook_2}
                                    alt=""
                                    className="rounded-2xl w-full h-auto mx-auto mt-4 hover:scale-105 transition-transform duration-300"
                                />
                            </div>
                            <div className="col-span-2 max-md:col-span-5">
                                <img
                                    src={assets.lookbook_3}
                                    alt=""
                                    className="rounded-2xl w-full h-auto mx-auto mt-4 hover:scale-105 transition-transform duration-300"
                                />
                            </div>
                            <div className="col-span-2 max-md:col-span-5">
                                <img
                                    src={assets.lookbook_4}
                                    alt=""
                                    className="rounded-2xl w-full h-auto mx-auto mt-4 hover:scale-105 transition-transform duration-300"
                                />
                            </div>
                            <div className="col-span-2 max-md:col-span-5">
                                <img
                                    src={assets.lookbook_5}
                                    alt=""
                                    className="rounded-2xl w-full h-auto mx-auto mt-4 hover:scale-105 transition-transform duration-300"
                                />
                            </div>
                            <div className="col-span-2 max-md:col-span-5">
                                <img
                                    src={assets.lookbook_6}
                                    alt=""
                                    className="rounded-2xl w-full h-auto mx-auto mt-4 hover:scale-105 transition-transform duration-300"
                                />
                            </div>
                            <div className="col-span-2 max-md:col-span-5">
                                <img
                                    src={assets.lookbook_7}
                                    alt=""
                                    className="rounded-2xl w-full h-auto mx-auto hover:scale-105 transition-transform duration-300"
                                />
                            </div>
                            <div className="col-span-2 max-md:col-span-5">
                                <img
                                    src={assets.lookbook_8}
                                    alt=""
                                    className="rounded-2xl w-full h-auto mx-auto mt-4 hover:scale-105 transition-transform duration-300"
                                />
                            </div>
                            <div className="col-span-2 max-md:col-span-5">
                                <img
                                    src={assets.lookbook_9}
                                    alt=""
                                    className="rounded-2xl w-full h-auto mx-auto mt-4 hover:scale-105 transition-transform duration-300"
                                />
                            </div>
                            <div className="col-span-2 max-md:col-span-5">
                                <img
                                    src={assets.lookbook_10}
                                    alt=""
                                    className="rounded-2xl w-full h-auto mx-auto mt-4 hover:scale-105 transition-transform duration-300"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </>
        </div>
    );
};

export default Home;
