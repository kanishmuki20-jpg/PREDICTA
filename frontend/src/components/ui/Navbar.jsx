
import { BarChart3 } from "lucide-react";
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
        <nav className="bg-blue-600 text-white p-4 flex justify-between items-center">

            <h1 className="text-xl font-bold">
                <BarChart3 className="inline mr-2" />
                Predicta
            </h1>

            <div className="flex items-center gap-4">
                <span>Business Forecasting Platform</span>

                <button
                    onClick={handleLogout}
                    className="bg-white text-blue-600 px-4 py-2 rounded hover:bg-gray-100"
                >
                    Logout
                </button>
            </div>

        </nav>
    );
}

export default Navbar;
