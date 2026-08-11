import { useState } from "react";
import { Link } from "react-router-dom";
import { getImageUrl } from "../../utils/image";
import { Heart, Eye, LayoutGrid } from "lucide-react";
import { Tooltip } from "react-tooltip";
import "react-tooltip/dist/react-tooltip.css";
const CardProduct = ({ product }) => {
    if (!product) return null;
    const { name, slug, variants } = product;
    const actualPrice = product.price || variants?.[0]?.price || 0;
    const actualSalePrice = product.sale_price || variants?.[0]?.salePrice || null;
    const formatPrice = (value) =>
        new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND",
        }).format(value);
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const [thumbnail, setThumbnail] = useState(variants?.[0]?.images?.[0]);
    const uniqueColorVariants = Object.values(
        (variants || []).reduce((acc, v) => {
            if (v.colorId) {
                if (!acc[v.colorId.name] || (v.images?.length > 0 && (!acc[v.colorId.name].images || acc[v.colorId.name].images.length === 0))) {
                    acc[v.colorId.name] = v;
                }
            }
            return acc;
        }, {})
    );

    return (
        <div className="py-4 ps-2 group">
            <div className="relative ">
                <Link to={`/detail-product/${slug}`}>
                    <img
                        src={getImageUrl(thumbnail)}
                        alt=""
                        className="w-full max-w-[460px] h-auto rounded-2xl"
                    />
                </Link>
                <div className="flex flex-col justify-start items-center absolute top-2 right-2 gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="bg-white rounded-full p-2 shadow-lg hover:shadow-xl transition-shadow duration-300">
                        <Heart />
                    </div>
                    <div className="bg-white rounded-full p-2 shadow-lg hover:shadow-xl transition-shadow duration-300">
                        <Eye />
                    </div>
                </div>
                <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="flex items-center gap-3 bg-white px-10 py-1">
                        <LayoutGrid />
                        <span className="text-[10px] md:text-[18px] lg:text-[16px] font-medium text-gray-600 whitespace-nowrap">
                            Tùy chọn
                        </span>
                    </div>
                </div>
            </div>
            <div className="flex justify-start items-center gap-2 mt-3">
                <div className="flex justify-start items-center gap-2 mt-3 flex-wrap">
                    {uniqueColorVariants.map((item, index) => (
                        <div
                            key={index}
                            data-tooltip-id="color-tooltip"
                            data-tooltip-content={item.colorId?.name}
                            className="cursor-pointer rounded-full border-gray-400 border-2 w-6 h-7 flex items-center justify-center"
                            onClick={() => setThumbnail(item.images?.[0])}
                        >
                            <div className="rounded-full w-3/4 h-3/4 overflow-hidden">
                                <img
                                    src={getImageUrl(item.images?.[0])}
                                    alt=""
                                    className="w-full h-full object-cover rounded-full"
                                />
                            </div>
                        </div>
                    ))}
                </div>

                <Tooltip id="color-tooltip" place="bottom" />
            </div>
            <h3 className="text-gray-600 text-[12px] md:text-[16px] lg:text-[14px] font-semibold mt-2 hover:text-green-700 h-[30px]">
                {name}
            </h3>
            <div className="flex justify-start gap-3 mt-4">
                <span className="text-red-500 text-[14px] md:text-[18px] lg:text-[16px] font-semibold">
                    {formatPrice(actualPrice)}
                </span>
                {actualSalePrice && (
                    <span className="text-gray-400 line-through text-[12px] md:text-[16px] lg:text-[14px]">
                        {formatPrice(actualSalePrice)}
                    </span>
                )}
            </div>
        </div>
    );
};

export default CardProduct;
