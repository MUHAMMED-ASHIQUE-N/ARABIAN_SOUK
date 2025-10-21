// src/pages/Dashboard.jsx
import { useEffect, useState, useMemo } from "react";
import { db } from "../../firebase";
import { collection, getDocs } from "firebase/firestore";
import LoadingSpinner from "../components/LoadingSpinner";

const Dashboard = () => {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // ✅ 1. Add state for search and sorting
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("name-asc"); // Default sort: A-Z

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const categoriesSnapshot = await getDocs(collection(db, "categories"));
        const fetchedCategories = categoriesSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setCategories(fetchedCategories);

        const productsSnapshot = await getDocs(collection(db, "products"));
        const fetchedProducts = productsSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setProducts(fetchedProducts);

      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // ✅ 2. Process products based on search and sort
  const processedProducts = useMemo(() => {
    let filtered = products.filter(prod => prod.active); // Start with only active products

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(prod =>
        prod.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply sorting
    switch (sortBy) {
      case "name-asc":
        return filtered.sort((a, b) => a.name.localeCompare(b.name));
      case "name-desc":
        return filtered.sort((a, b) => b.name.localeCompare(a.name));
      case "price-asc":
        return filtered.sort((a, b) => Number(a.price) - Number(b.price));
      case "price-desc":
        return filtered.sort((a, b) => Number(b.price) - Number(a.price));
      default:
        return filtered;
    }
  }, [products, searchQuery, sortBy]);

  // ✅ 3. Group the *processed* products by category
  const groupedProducts = useMemo(() => {
    return categories
      .map(cat => ({
        ...cat,
        products: processedProducts.filter(prod => prod.category === cat.name),
      }))
      .filter(cat => cat.products.length > 0)
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [categories, processedProducts]);

  return (
    <div>

      {/* ✅ 4. Add Search and Sort UI Controls */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6 p-4 bg-white rounded-lg shadow">
        <input
          type="text"
          placeholder="Search for a product..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="border rounded-md px-4 py-2 w-full sm:w-1/2 lg:w-1/3 focus:outline-none focus:ring-2 focus:ring-secondary"
        />
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="border rounded-md px-4 py-2 w-full sm:w-auto bg-white focus:outline-none focus:ring-2 focus:ring-secondary"
        >
          <option value="name-asc">Sort by Name (A-Z)</option>
          <option value="name-desc">Sort by Name (Z-A)</option>
          <option value="price-asc">Sort by Price (Low-High)</option>
          <option value="price-desc">Sort by Price (High-Low)</option>
        </select>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <div className="space-y-8   h-[510px] overflow-y-scroll">
          {groupedProducts.length > 0 ? (
            groupedProducts.map((cat) => (
              <div key={cat.id} className="animate-fade-in-up" >
                <h3 className="text-2xl font-semibold mb-4 border-b-2 border-secondary pb-2 text-primary">
                  {cat.name}
                </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6   ">
                  {cat.products.map((prod) => (
                    <div key={prod.id} className="bg-white p-4 rounded-lg shadow hover:shadow-lg transition flex flex-col">
                      {prod.imageUrl && (
                        <img src={prod.imageUrl} alt={prod.name} className="h-40 w-full object-cover rounded-md mb-3" />
                      )}
                      <h4 className="text-lg font-bold text-primary">{prod.name}</h4>
                      <p className="text-gray-500 text-sm mb-2 flex-grow">{prod.ingredients}</p>
                      <p className="text-primary font-extrabold text-lg mt-auto">${prod.price}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center text-gray-500 py-10 bg-white rounded-lg shadow">
              <p className="text-lg font-semibold">No Products Found</p>
              <p>Your search or filter returned no results.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Dashboard;