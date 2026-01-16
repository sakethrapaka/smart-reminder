import { useState, useRef, useEffect } from 'react';
import { Calendar, Trash2, CheckCircle, Circle, Bell, Clock, Info, ChevronRight, AlignLeft } from 'lucide-react';

const ReminderItem = ({ reminder, onToggle, onDelete, onUpdate }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const isCompleted = reminder.isCompleted;
    const inputRef = useRef(null);

    // Auto-focus title if it's a "New Reminder"
    useEffect(() => {
        if (reminder.title === 'New Reminder' && !reminder.notes && !reminder.date) {
            // setIsExpanded(true); // Optional: Expand on new
        }
    }, [reminder]);

    const handleUpdate = (updates) => {
        onUpdate(reminder.id, updates);
    };

    return (
        <div className={`group flex flex-col p-1.5 transition-all duration-300 rounded-xl ${isExpanded ? 'bg-gray-50 dark:bg-white/5 my-2 shadow-sm' : 'bg-transparent'
            }`}>
            <div className={`flex items-start px-2 py-1.5 rounded-lg ${!isExpanded && 'hover:bg-gray-100 dark:hover:bg-white/5'}`}>
                {/* Circle Checkbox */}
                <button
                    onClick={() => onToggle(reminder.id, !isCompleted)}
                    className={`mt-1 mr-3 flex-shrink-0 transition-all duration-300 active:scale-75 ${isCompleted ? 'text-[#007AFF]' : 'text-gray-300 dark:text-gray-600 hover:text-gray-400'
                        }`}
                >
                    {isCompleted ? (
                        <div className="relative">
                            <CheckCircle className="w-6 h-6 fill-current" />
                        </div>
                    ) : (
                        <Circle className="w-6 h-6 stroke-[1.5]" />
                    )}
                </button>

                {/* Main Content Area */}
                <div className="flex-1 min-w-0" onClick={() => !isExpanded && setIsExpanded(true)}>
                    <div className="flex items-center justify-between">
                        <input
                            ref={inputRef}
                            type="text"
                            value={reminder.title}
                            onChange={(e) => handleUpdate({ title: e.target.value })}
                            onFocus={() => setIsExpanded(true)}
                            className={`w-full bg-transparent outline-none text-[17px] border-none p-0 focus:ring-0 font-normal transition-all ${isCompleted ? 'text-gray-400 line-through' : 'text-gray-900 dark:text-white'
                                }`}
                            placeholder="Reminder Title"
                        />

                        <div className="flex items-center space-x-1 pl-4">
                            {!isExpanded && (
                                <>
                                    {reminder.notify && <Bell size={14} className="text-[#007AFF]" />}
                                    <ChevronRight size={18} className="text-gray-300 dark:text-gray-700 opacity-0 group-hover:opacity-100 transition-opacity" />
                                </>
                            )}
                            {isExpanded && (
                                <button
                                    onClick={(e) => { e.stopPropagation(); onDelete(reminder.id); }}
                                    className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-1.5 rounded-full transition-colors"
                                    title="Delete"
                                >
                                    <Trash2 size={18} />
                                </button>
                            )}
                        </div>
                    </div>

                    {!isExpanded && (
                        <div className="flex items-center space-x-3 mt-0.5 text-[13px] text-gray-500 dark:text-gray-400">
                            {reminder.date && (
                                <div className={`flex items-center ${new Date(reminder.date).toDateString() === new Date().toDateString() ? 'text-[#007AFF]' : ''}`}>
                                    <Calendar size={12} className="mr-1" />
                                    {new Date(reminder.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                    {reminder.time && <span className="ml-1 flex items-center"><Clock size={10} className="mx-1" />{reminder.time}</span>}
                                </div>
                            )}
                            {reminder.notes && (
                                <div className="flex items-center truncate max-w-[250px]">
                                    <AlignLeft size={12} className="mr-1 text-gray-400" />
                                    <span className="truncate">{reminder.notes}</span>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* EXPANDED DETAILS - Animation Wrapper */}
            {isExpanded && (
                <div className="px-11 pb-3 space-y-4 pt-1 animate-in fade-in duration-300 slide-in-from-top-2">
                    {/* Notes area */}
                    <div className="flex flex-col">
                        <textarea
                            value={reminder.notes || ''}
                            onChange={(e) => handleUpdate({ notes: e.target.value })}
                            placeholder="Add Notes"
                            className="bg-transparent text-[14px] text-gray-600 dark:text-gray-400 outline-none border-none p-0 focus:ring-0 resize-none min-h-[40px] placeholder-gray-400"
                        />
                    </div>

                    <div className="flex flex-wrap gap-4 items-center pt-2 border-t border-gray-100 dark:border-white/5">
                        {/* Date Tag */}
                        <div className="flex items-center bg-gray-100 dark:bg-white/10 rounded-lg px-2 py-1 relative">
                            <Calendar size={14} className="text-[#007AFF] mr-2" />
                            <input
                                type="date"
                                value={reminder.date || ''}
                                onChange={(e) => handleUpdate({ date: e.target.value })}
                                className="bg-transparent text-[13px] border-none p-0 focus:ring-0 text-gray-700 dark:text-gray-300 w-[110px]"
                            />
                        </div>

                        {/* Time Tag */}
                        <div className="flex items-center bg-gray-100 dark:bg-white/10 rounded-lg px-2 py-1 relative">
                            <Clock size={14} className="text-red-500 mr-2" />
                            <input
                                type="time"
                                value={reminder.time || ''}
                                onChange={(e) => handleUpdate({ time: e.target.value })}
                                className="bg-transparent text-[13px] border-none p-0 focus:ring-0 text-gray-700 dark:text-gray-300 w-[80px]"
                            />
                        </div>

                        {/* Notify Toggle */}
                        <button
                            onClick={() => handleUpdate({ notify: !reminder.notify })}
                            className={`flex items-center space-x-2 px-3 py-1 rounded-full transition-all text-[13px] font-medium ${reminder.notify
                                    ? 'bg-[#007AFF] text-white'
                                    : 'bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-gray-400 hover:bg-gray-200'
                                }`}
                        >
                            <Bell size={14} />
                            <span>{reminder.notify ? 'Notify On' : 'Notify Off'}</span>
                        </button>

                        <div className="flex-1" />

                        <button
                            onClick={(e) => { e.stopPropagation(); setIsExpanded(false); }}
                            className="text-[#007AFF] text-[15px] font-semibold hover:opacity-70 pr-2"
                        >
                            Done
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ReminderItem;
