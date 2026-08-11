import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";
import { getImageUrl } from "../../utils/image";

const DropdownMenu = (props) => {
    const [isOpen, setIsOpen] = useState(false);
    const { child, list_item, onClose } = props;
    return (
        <div className="pb-2">
            <div className="flex items-center justify-between mt-2">
                <Link
                    to={`/category/${child.slug}`}
                    onClick={onClose}
                    className="flex items-center space-x-2"
                >
                    <img
                        src={getImageUrl(child.imageUrl || child.image)}
                        alt=""
                        className="max-w-[40px] max-h-[40px] rounded-full"
                    />
                    <span className="text-[16px] hover:text-red-500">
                        {child.name}
                    </span>
                </Link>
                <ChevronDown
                    onClick={() => setIsOpen(!isOpen)}
                    className={`cursor-pointer ${
                        isOpen ? "rotate-180" : ""
                    } mr-2 transition-transform duration-200 ease-linear ${
                        list_item.length === 0 ? "hidden" : "block"
                    }`}
                />
            </div>
            <div
                className={`flex flex-col space-y-2 ml-12 mt-3 transition-transform duration-200 ease-linear ${
                    isOpen ? "block" : "hidden"
                }`}
            >
                {list_item.map((item, index) => (
                    <Link
                        to={`category/${item.slug}`}
                        key={index}
                        onClick={onClose}
                    >
                        <span className="text-[16px] hover:text-red-500">
                            {item.name}
                        </span>
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default DropdownMenu;
