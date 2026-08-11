import
const SectionHeader = ({ title, links, activeTab, onTabChange, tabs }) => {
    return (
        <div className="flex flex-col lg:flex-row items-center justify-between mt-8 px-4 md:px-8 lg:px-12">
            {title && (
                <h4 className="text-2xl md:text-3xl text-gray-800 font-medium text-center lg:text-left mb-4 lg:mb-0">
                    {title}
                </h4>
            )}

            {tabs ? (
                <div className="flex border-b border-gray-300 text-sm md:text-base overflow-x-auto max-w-full">
                    {tabs.map((tab, index) => (
                        <button
                            key={index}
                            onClick={() => onTabChange(index)}
                            className={`px-3 md:px-4 py-2 -mb-px font-medium border-b-2 transition-all whitespace-nowrap ${
                                activeTab === index
                                    ? "text-gray-500 border-gray-500"
                                    : "text-gray-800 border-transparent hover:text-gray-800 hover:border-gray-800"
                            }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            ) : links ? (
                <div className="flex gap-4 md:gap-6 text-sm md:text-base overflow-x-auto max-w-full">
                    {links.map((link, index) => (
                        <Link
                            key={index}
                            to={link.to}
                            className="hover:text-red-500 whitespace-nowrap transition-colors"
                        >
                            {link.label}
                        </Link>
                    ))}
                </div>
            ) : null}
        </div>
    );
};

export default SectionHeader;
