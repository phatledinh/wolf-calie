import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";

import "swiper/css";
import "swiper/css/navigation";

import { Navigation } from "swiper/modules";
import { getImageUrl } from "../../utils/image";
const CategorySlide = ({ categoryNode }) => {
    if (!categoryNode) return null;
    const slides = categoryNode.map((category, idx) => (
        <SwiperSlide key={category?.id || category?._id || `cat-slide-${idx}`}>
            <div
                className="bg-no-repeat bg-center bg-cover w-[200px] h-[200px] flex flex-col justify-end rounded-2xl hover:scale-105 transition-transform duration-300"
                style={{
                    backgroundImage: `url(${getImageUrl(category?.imageUrl || category?.image)})`,
                }}
            >
                <Link to={`/category/${category.slug}`}>
                    <span className="text-2xl font-medium text-white p-2 hover:text-red-600">
                        {category.name}
                    </span>
                </Link>
            </div>
        </SwiperSlide>
    ));

    return (
        <Swiper
            slidesPerView={6}
            spaceBetween={20}
            navigation={true}
            modules={[Navigation]}
            className="mySwiper"
        >
            {slides}
        </Swiper>
    );
};

export default CategorySlide;
