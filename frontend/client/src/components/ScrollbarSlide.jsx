import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/scrollbar";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { Scrollbar, Navigation, Pagination } from "swiper/modules";
import CardProduct from "./CardProduct";

const ScrollbarSlide = ({ total, item, type, products = [] }) => {
    const swiperProps = type
        ? { pagination: { clickable: true } }
        : { scrollbar: { draggable: true } };

    // Use products array to generate slides, limited to 'total' if provided
    const slides = products.slice(0, total).map((product) => (
        <SwiperSlide key={product._id}>
            <CardProduct product={product} />
        </SwiperSlide>
    ));

    return (
        <Swiper
            slidesPerView={item}
            {...swiperProps}
            navigation={true}
            modules={[Scrollbar, Navigation, Pagination]}
            className="mySwiper"
        >
            {slides}
        </Swiper>
    );
};

export default ScrollbarSlide;
