import clsx from "clsx";
import { assets } from "../assets/image/assets";
import CardProduct from "./CardProduct";

const SessionProduct = ({
    image,
    grid_total,
    grid_banner,
    grid_item,
    index,
    products = [],
}) => {
    return (
        <div
            className={clsx("grid max-md:grid-cols-10", {
                "grid-cols-9": grid_total === 9,
                "grid-cols-10": grid_total === 10,
                "grid-cols-12": grid_total === 12,
            })}
        >
            {image !== "" ? (
                <>
                    <div
                        className={clsx("max-lg:col-span-10", {
                            "col-span-3": grid_banner === 3,
                            "col-span-4": grid_banner === 4,
                            "max-md:col-span-12": grid_total === 12,
                        })}
                    >
                        <img
                            src={assets[image]}
                            alt=""
                            className="rounded-2xl w-full h-auto mt-4"
                        />
                    </div>
                    {products.slice(index, grid_item).map((product, idx) => (
                        <div
                            key={product?.id || product?._id || `sp-${idx}`}
                            className={clsx("col-span-2 max-md:hidden")}
                        >
                            <CardProduct product={product} />
                        </div>
                    ))}
                </>
            ) : (
                <>
                    {products.slice(0, grid_item).map((product, idx) => (
                        <div key={product?.id || product?._id || `sp-all-${idx}`} className="col-span-2">
                            <CardProduct product={product} />
                        </div>
                    ))}
                </>
            )}
        </div>
    );
};

export default SessionProduct;
