// src/pages/Subcategories.jsx
import { useEffect, useState } from "react";
import { collection, addDoc, getDocs, deleteDoc, doc, query, where } from "firebase/firestore";
import { db } from "../../firebase";
import Modal from "../components/Modal";
import LoadingSpinner from "../components/LoadingSpinner";
import { FaPlus } from "react-icons/fa";

// Cloudinary config (assuming these are defined globally or imported correctly)
const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

// Re-using the image upload function from Products/Categories
const uploadImageToCloudinary = async (file) => {
  const data = new FormData();
  data.append("file", file);
  data.append("upload_preset", UPLOAD_PRESET);
  data.append("cloud_name", CLOUD_NAME);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
    method: "POST",
    body: data,
  });
  const json = await res.json();
  return json.secure_url;
};

const Subcategories = () => {
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [newSubcategory, setNewSubcategory] = useState({ name: "", parentCategory: "" });
  const [newImage, setNewImage] = useState(null); // ✅ NEW: State for image file
  const [pageLoading, setPageLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  const fetchData = async () => {
    const catSnapshot = await getDocs(collection(db, "categories"));
    const catData = catSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })).sort((a, b) => a.name.localeCompare(b.name));
    setCategories(catData);

    const subcatSnapshot = await getDocs(collection(db, "subcategories"));
    const subcatData = subcatSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    setSubcategories(subcatData);
  };

  useEffect(() => {
    setPageLoading(true);
    fetchData().finally(() => setPageLoading(false));
  }, []);
  
  const handleAddSubcategory = async (e) => {
    e.preventDefault();
    // ✅ MODIFIED: Check for image as well
    if (!newSubcategory.name || !newSubcategory.parentCategory || !newImage) {
      return alert("Please enter a name, select a parent category, and an image.");
    }
    setActionLoading(true);
    try {
      // Check if subcategory already exists in the same parent category
      const existsQuery = query(
        collection(db, "subcategories"),
        where("name_lowercase", "==", newSubcategory.name.toLowerCase()),
        where("parentCategory", "==", newSubcategory.parentCategory)
      );
      const existingDocs = await getDocs(existsQuery);

      if (!existingDocs.empty) {
        alert("This subcategory already exists in the selected category.");
        setActionLoading(false);
        return;
      }
      
      // ✅ NEW: Upload image
      const imageUrl = await uploadImageToCloudinary(newImage);
      
      const parentCategoryObject = categories.find(c => c.id === newSubcategory.parentCategory);

      await addDoc(collection(db, "subcategories"), {
        name: newSubcategory.name,
        name_lowercase: newSubcategory.name.toLowerCase(),
        parentCategory: newSubcategory.parentCategory,
        parentCategoryName: parentCategoryObject?.name || 'Unknown',
        imageUrl: imageUrl // ✅ NEW: Save image URL
      });

      setNewSubcategory({ name: "", parentCategory: "" });
      setNewImage(null); // ✅ NEW: Clear image state
      // Clear file input visually
      if(document.getElementById('subcategory-image-input')) {
        document.getElementById('subcategory-image-input').value = '';
      }
      setIsAddModalOpen(false);
      fetchData(); // Refresh list
    } catch (err) {
      console.error("Error adding subcategory:", err);
    } finally {
      setActionLoading(false);
    }
  };
  
  const handleOpenDeleteModal = (subcat) => {
    setItemToDelete(subcat);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (itemToDelete) {
      await deleteDoc(doc(db, "subcategories", itemToDelete.id));
      fetchData();
      setIsDeleteModalOpen(false);
      setItemToDelete(null);
    }
  };
  
  // Group subcategories by parent for display
  const groupedSubcategories = categories.map(cat => ({
      ...cat,
      subcategories: subcategories.filter(sub => sub.parentCategory === cat.id)
  })).filter(cat => cat.subcategories.length > 0);

  return (
    <div className="h-[84vh] overflow-y-scroll">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-3xl text-primary font-bold">Subcategory Management</h2>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg shadow hover:bg-primary/85 transition"
        >
          <FaPlus /> Create Subcategory
        </button>
      </div>

      {pageLoading ? <LoadingSpinner /> : (
         groupedSubcategories.map(cat => (
            <div key={cat.id} className="mb-6">
                <h3 className="text-xl font-semibold mb-3 text-primary border-b pb-2">{cat.name}</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {cat.subcategories.map(sub => (
                        <div key={sub.id} className="bg-white p-3 rounded-lg shadow flex flex-col items-center"> {/* Modified display for image */}
                            {sub.imageUrl && ( // ✅ NEW: Display image
                                <img src={sub.imageUrl} alt={sub.name} className="w-20 h-20 object-cover rounded-md mb-2" />
                            )}
                            <span className="text-gray-700 font-medium">{sub.name}</span>
                            <span className="text-sm text-gray-500">{sub.parentCategoryName}</span> {/* Display parent category name */}
                            <button onClick={() => handleOpenDeleteModal(sub)} className="text-red-500 hover:text-red-700 mt-2">Delete</button>
                        </div>
                    ))}
                </div>
            </div>
         ))
      )}

      {/* Add Modal */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)}>
        <form onSubmit={handleAddSubcategory}>
          <h3 className="text-2xl font-bold text-gray-800 mb-4">Add New Subcategory</h3>
          <div className="flex flex-col gap-4">
            <select
              value={newSubcategory.parentCategory}
              onChange={(e) => setNewSubcategory({ ...newSubcategory, parentCategory: e.target.value })}
              className="border rounded px-4 py-2 w-full bg-white focus:outline-none focus:ring-2 focus:ring-secondary"
              required
            >
              <option value="">-- Select Parent Category --</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
            <input type="text" value={newSubcategory.name} onChange={(e) => setNewSubcategory({ ...newSubcategory, name: e.target.value })} placeholder="Subcategory name..." className="border rounded px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-secondary" required />
            {/* ✅ NEW: Image input field */}
            <input 
                id="subcategory-image-input" // Add an ID to clear it
                type="file" 
                onChange={(e) => setNewImage(e.target.files[0])} 
                className="border rounded px-4 py-2 w-full bg-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-secondary/20 file:text-secondary hover:file:bg-secondary/30" 
                accept="image/*" 
                required 
            />
            <button type="submit" disabled={actionLoading} className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-primary/85 transition disabled:bg-gray-400">
              {actionLoading ? "Saving..." : "Add Subcategory"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)}>
        <div className="text-center">
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Confirm Deletion</h3>
            <p className="text-gray-600 mb-6">Are you sure you want to delete <span className="font-semibold text-primary">{itemToDelete?.name}</span>?</p>
            <div className="flex justify-center gap-4">
                <button onClick={() => setIsDeleteModalOpen(false)} className="px-6 py-2 rounded-md bg-gray-200">Cancel</button>
                <button onClick={handleConfirmDelete} className="px-6 py-2 rounded-md bg-red-600 text-white">Delete</button>
            </div>
        </div>
      </Modal>
    </div>
  );
};

export default Subcategories;