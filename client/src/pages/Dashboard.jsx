import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';

const Dashboard = () => {
    const { user, logout } = useAuth();

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
            <nav className="bg-white dark:bg-gray-800 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <h1 className="text-xl font-bold text-indigo-600 dark:text-indigo-400">SecureAuth</h1>
                        </div>
                        <div className="flex items-center space-x-4">
                            <ThemeToggle />
                            <button
                                onClick={logout}
                                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 px-3 py-2 rounded-md text-sm font-medium"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
                <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                        Welcome, {user?.name}!
                    </h2>
                    <div className="bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-100 dark:border-indigo-800 rounded-md p-4 mb-6">
                        <h3 className="text-lg font-medium text-indigo-800 dark:text-indigo-200">User Profile</h3>
                        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Email Address</p>
                                <p className="text-base font-medium text-gray-900 dark:text-white">{user?.email}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">User ID</p>
                                <p className="text-base font-medium text-gray-900 dark:text-white">{user?._id}</p>
                            </div>
                        </div>
                    </div>

                    <div className="prose dark:prose-invert max-w-none">
                        <p className="text-gray-600 dark:text-gray-300">
                            You are securely logged in. This is a protected route that only authenticated users can access.
                            Your session is managed with short-lived access tokens and secure HTTP-only refresh tokens.
                        </p>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
