import { Calendar, Inbox, Flag, List, Search, Plus, Clock } from 'lucide-react';

const Sidebar = ({ activeFilter, onFilterChange, lists, counts, onAddList }) => {
    const filters = [
        { id: 'today', label: 'Today', icon: Calendar, count: counts.today, color: 'text-blue-500', bgColor: 'bg-blue-500' },
        { id: 'scheduled', label: 'Scheduled', icon: Clock, count: counts.scheduled, color: 'text-red-500', bgColor: 'bg-red-500' },
        { id: 'all', label: 'All', icon: Inbox, count: counts.all, color: 'text-gray-500', bgColor: 'bg-gray-600' },
        { id: 'flagged', label: 'Flagged', icon: Flag, count: counts.flagged, color: 'text-orange-500', bgColor: 'bg-orange-500' },
    ];

    return (
        <div className="w-64 bg-[#F2F2F7] dark:bg-[#1C1C1E] border-r border-gray-200 dark:border-gray-800 h-screen flex flex-col pt-4">
            <div className="px-4 mb-4">
                <div className="relative">
                    <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
                    <input
                        type="text"
                        placeholder="Search"
                        className="w-full bg-[#E3E3E8] dark:bg-[#2C2C2E] rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-none text-gray-800 dark:text-gray-200"
                    />
                </div>
            </div>

            <div className="px-3 grid grid-cols-2 gap-3 mb-6">
                {filters.map((filter) => (
                    <button
                        key={filter.id}
                        onClick={() => onFilterChange(filter.id)}
                        className={`p-3 rounded-2xl flex flex-col justify-between h-[85px] transition-all duration-200 ${activeFilter === filter.id
                                ? `${filter.bgColor} text-white shadow-sm`
                                : 'bg-white dark:bg-[#2C2C2E] text-gray-700 dark:text-gray-300 hover:opacity-90'
                            }`}
                    >
                        <div className="flex justify-between w-full">
                            <div className={`p-1.5 rounded-full ${activeFilter === filter.id ? 'bg-white/20' : 'bg-transparent'}`}>
                                <filter.icon size={22} className={activeFilter === filter.id ? 'text-white' : filter.color} />
                            </div>
                            <span className={`font-bold text-2xl ${activeFilter === filter.id ? 'text-white' : 'dark:text-white text-gray-900'}`}>{filter.count}</span>
                        </div>
                        <span className={`text-[13px] font-semibold self-start mt-1 ${activeFilter === filter.id ? 'text-white/90' : 'text-gray-500 dark:text-gray-400'}`}>{filter.label}</span>
                    </button>
                ))}
            </div>

            <div className="flex-1 overflow-y-auto px-4">
                <h3 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-tight mb-2 ml-1">My Lists</h3>
                <ul className="space-y-0.5">
                    {lists.map((list) => (
                        <li key={list.id}>
                            <button
                                onClick={() => onFilterChange(list.name)}
                                className={`w-full flex items-center px-3 py-2 text-[15px] font-medium rounded-lg transition-colors ${activeFilter === list.name
                                        ? 'bg-[#007AFF] text-white'
                                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200/50 dark:hover:bg-white/10'
                                    }`}
                            >
                                <div className={`p-1 rounded-full mr-3 ${activeFilter === list.name ? 'bg-white/20' : 'bg-blue-500'}`}>
                                    <List size={14} className="text-white" />
                                </div>
                                <span className="truncate">{list.name}</span>
                                <span className={`ml-auto text-[15px] ${activeFilter === list.name ? 'text-white/80' : 'text-gray-400'}`}>{list.count}</span>
                            </button>
                        </li>
                    ))}
                </ul>
            </div>

            <div className="p-4 border-t border-gray-200 dark:border-gray-800">
                <button
                    onClick={onAddList}
                    className="flex items-center text-[#007AFF] hover:opacity-80 text-[15px] font-medium transition-all active:scale-95"
                >
                    <Plus size={18} className="mr-2" strokeWidth={3} />
                    Add List
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
