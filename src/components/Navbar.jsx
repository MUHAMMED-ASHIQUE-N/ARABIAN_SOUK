// src/components/Navbar.jsx
import { useLayout } from "../context/LayoutContext";
import { useAuth } from "../context/AuthContext";
import { HiMenuAlt1 } from "react-icons/hi";
import { IoMdLogOut } from "react-icons/io";

const Navbar = () => {
  const { toggleSidebar } = useLayout();
  const { logout } = useAuth(); // Assuming your AuthContext provides a logout function

  return (
    <nav className="bg-white shadow p-4 text-primary flex justify-between items-center sticky top-0 z-20">
      <div className="flex items-center gap-4">
        {/* Hamburger Menu Icon - visible only on smaller screens */}
        <button onClick={toggleSidebar} className="lg:hidden text-primary">
          <HiMenuAlt1 size={28} />
        </button>
        <h1 className="text-xl font-bold hidden sm:block">Admin Panel</h1>
      </div>
      
      {/* Logout Button */}
      <button
        onClick={logout}
        className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition"
      >
        <IoMdLogOut size={20} />
        <span className="hidden sm:block">Logout</span>
      </button>
    </nav>
  );
};

export default Navbar;