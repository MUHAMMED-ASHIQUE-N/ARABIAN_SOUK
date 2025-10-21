// src/components/Sidebar.jsx
import { Link, NavLink } from "react-router-dom";
import { useLayout } from "../context/LayoutContext";
import { RxDashboard } from "react-icons/rx";
import { BiCategoryAlt } from "react-icons/bi";
import { FiPackage } from "react-icons/fi";
import { TbReportAnalytics } from "react-icons/tb";

const Sidebar = () => {
  const { isSidebarOpen, toggleSidebar } = useLayout();

  // Close sidebar on link click on mobile
  const handleLinkClick = () => {
    if (window.innerWidth < 1024) {
      toggleSidebar();
    }
  };

  return (
    <>
      {/* Overlay for mobile */}
      <div
        className={`fixed inset-0 bg-black/75 bg-opacity-50 z-30 lg:hidden ${
          isSidebarOpen ? "block" : "hidden"
        }`}
        onClick={toggleSidebar}
      ></div>

      <aside
        className={`fixed top-0 left-0 z-40 w-64 h-screen bg-primary text-text p-5 transition-transform duration-300 ease-in-out 
                   ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"} 
                   lg:translate-x-0 lg:relative lg:w-64`}
      >
        <h2 className="text-2xl font-bold mb-10 text-secondary">Menu Admin</h2>
        <ul className="space-y-4">
          <li>
            <NavLink
              to="/dashboard"
              onClick={handleLinkClick}
              className={({ isActive }) =>
                `flex items-center gap-4 px-4 py-2 rounded-md transition-colors ${
                  isActive
                    ? "bg-secondary text-primary"
                    : "hover:bg-secondary hover:text-primary"
                }`
              }
            >
              <RxDashboard size={20} />
              <span>Dashboard</span>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/categories"
              onClick={handleLinkClick}
              className={({ isActive }) =>
                `flex items-center gap-4 px-4 py-2 rounded-md transition-colors ${
                  isActive
                    ? "bg-secondary text-primary"
                    : "hover:bg-secondary hover:text-primary"
                }`
              }
            >
              <BiCategoryAlt size={20} />
              <span>Categories</span>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/sub-categories"
              onClick={handleLinkClick}
              className={({ isActive }) =>
                `flex items-center gap-4 px-4 py-2 rounded-md transition-colors ${
                  isActive
                    ? "bg-secondary text-primary"
                    : "hover:bg-secondary hover:text-primary"
                }`
              }
            >
              <BiCategoryAlt size={20} />
              <span>Sub Categories</span>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/products"
              onClick={handleLinkClick}
              className={({ isActive }) =>
                `flex items-center gap-4 px-4 py-2 rounded-md transition-colors ${
                  isActive
                    ? "bg-secondary text-primary"
                    : "hover:bg-secondary hover:text-primary"
                }`
              }
            >
              <FiPackage size={20} />
              <span>Products</span>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/reports"
              onClick={handleLinkClick}
              className={({ isActive }) =>
                `flex items-center gap-4 px-4 py-2 rounded-md transition-colors ${
                  isActive
                    ? "bg-secondary text-primary"
                    : "hover:bg-secondary hover:text-primary"
                }`
              }
            >
              <TbReportAnalytics size={20} />
              <span>Reports</span>
            </NavLink>
          </li>
        </ul>
      </aside>
    </>
  );
};

export default Sidebar;