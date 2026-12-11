
import { BarChart3, LogOut, Bell } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../api";

function Navbar() {
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await api.post("/users/logout");
            alert("Logout successful");
            navigate("/login");
        } catch (error) {
            console.log(error);
            alert("Logout failed. Please try again.");
        }
    };

    return (
        <nav className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center shadow-sm">

            <div className="flex items-center gap-3">
                <div className="bg-blue-600 p-2 rounded-lg">
                    <BarChart3 className="text-white" size={25} />
                </div>

                <div>
                    <h1 className="text-xl font-bold text-gray-800">
                        Predicta
                    </h1>
                    <p className="text-xs text-gray-500">
                        Business Forecasting Platform
                    </p>
                </div>
            </div>

            <div className="flex items-center gap-5">
                <button className="text-gray-500 hover:text-blue-600">
                    <Bell size={21} />
                </button>

                <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                >
                    <LogOut size={17} />
                    Logout
                </button>
            </div>

        </nav>
    );
}

export default Navbar;
