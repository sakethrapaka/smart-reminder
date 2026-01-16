import ThemeToggle from './ThemeToggle';

const AuthCard = ({ children, title, subtitle }) => {
    return (
        <div className="min-h-screen flex items-center justify-center bg-cover bg-center bg-no-repeat relative p-4"
            style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1519681393784-d120267933ba?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80")' }}
        >
            <div className="absolute inset-0 bg-black/30 backdrop-blur-sm"></div>

            <div className="absolute top-4 right-4 z-10">
                <ThemeToggle />
            </div>

            <div className="relative w-full max-w-md bg-white/80 dark:bg-gray-900/80 backdrop-blur-md rounded-2xl shadow-xl overflow-hidden border border-white/20 dark:border-gray-700/50 transform transition-all hover:scale-[1.01] duration-300">
                <div className="px-8 py-10">
                    <div className="text-center mb-8">
                        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{title}</h2>
                        {subtitle && <p className="text-gray-600 dark:text-gray-400">{subtitle}</p>}
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
};

export default AuthCard;
