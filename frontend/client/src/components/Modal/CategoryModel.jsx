import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { X } from "lucide-react";
import { assets } from "../../assets/image/assets";
import DropdownMenu from "../DropdownMenu";
import { fetchAllCategoryAPI } from "../../services/categoryApi";

const CategoryModel = ({ onClose }) => {
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        const loadCategory = async () => {
            try {
                const res = await fetchAllCategoryAPI();
                console.log(">>>>> data: ", res);
                
                // Get the array of categories
                const categoriesData = Array.isArray(res) ? res : (res?.data || []);
                
                // Build a tree structure
                const categoryMap = {};
                categoriesData.forEach(cat => {
                    categoryMap[cat.id || cat._id] = { ...cat, children: [] };
                });

                const tree = [];
                categoriesData.forEach(cat => {
                    const parentId = cat.parentId || cat.parent;
                    if (parentId && categoryMap[parentId]) {
                        categoryMap[parentId].children.push(categoryMap[cat.id || cat._id]);
                    } else if (!parentId) {
                        tree.push(categoryMap[cat.id || cat._id]);
                    }
                });

                setCategories(tree);
            } catch (error) {
                console.error("Error fetching categories:", error);
            }
        };

        loadCategory();
    }, []);

    return (
        <div className="absolute top-[15px] z-100 w-full max-h-[570px] px-6 left-1/2 -translate-x-1/2 ">
            <div className="bg-[#F9FAFA] rounded-2xl">
                <h4 className="text-2xl font-medium text-black text-center pt-6">
                    Bộ sưu tập
                </h4>
                <div className="grid grid-cols-12">
                    <div className="col-span-12 md:col-span-6 lg:col-span-3 p-4">
                        <img
                            src={assets.menu_collection_1}
                            alt=""
                            className="rounded-2xl w-full h-auto"
                        />
                        <h5 className="font-medium text-gray-800 mt-3 text-[16px]">
                            BST Peaceful
                        </h5>
                    </div>
                    <div className="col-span-12 md:col-span-6 lg:col-span-3 p-4">
                        <img
                            src={assets.menu_collection_2}
                            alt=""
                            className="rounded-2xl w-full h-auto"
                        />
                        <h5 className="font-medium text-gray-800 mt-3 text-[16px]">
                            Quần Jeans
                        </h5>
                    </div>
                    <div className="col-span-12 md:col-span-6 lg:col-span-3 p-4">
                        <img
                            src={assets.menu_collection_3}
                            alt=""
                            className="rounded-2xl w-full h-auto"
                        />
                        <h5 className="font-medium text-gray-800 mt-3 text-[16px]">
                            SMART.COOL - Tự do trong từng chuyển động
                        </h5>
                    </div>
                    <div className="col-span-12 md:col-span-6 lg:col-span-3 p-4">
                        <img
                            src={assets.menu_collection_4}
                            alt=""
                            className="rounded-2xl w-full h-auto"
                        />
                        <h5 className="font-medium text-gray-800 mt-3 text-[16px]">
                            Áo Gió
                        </h5>
                    </div>
                </div>

                <div className="grid grid-cols-12 bg-white rounded-b-2xl pt-3 shadow-fuchsia-100">
                    {categories.map((parent) => (
                        <div key={parent.id || parent._id} className="col-span-3 px-4 group">
                            <Link
                                to={`/category/${parent.slug}`}
                                onClick={onClose}
                            >
                                <span>{parent.name}</span>
                            </Link>
                            <div className="scrollbar scrollbar-thumb-gray-100 mt-3 scrollbar-track-gray-100 scrollbar-thin max-h-[230px] overflow-y-hidden group-hover:overflow-y-auto duration-500 ease-in">
                                {parent.children?.map((child) => (
                                    <DropdownMenu
                                        key={child.id || child._id}
                                        child={child}
                                        onClose={onClose}
                                        list_item={child.children?.map(
                                            (sub) => ({
                                                name: sub.name,
                                                slug: sub.slug,
                                            })
                                        ) || []}
                                    />
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <button
                onClick={onClose}
                className="flex items-center gap-2 rounded-4xl py-2 px-8 bg-[#E5E5E5] text-gray-600 mx-auto block mt-4 hover:text-white hover:bg-green-600 transition-colors duration-300"
            >
                <X />
                Đóng
            </button>
        </div>
    );
};

export default CategoryModel;
