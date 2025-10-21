// src/pages/Categories.jsx
import { useEffect, useState } from "react";
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc, query, where } from "firebase/firestore"; // ✅ FIXED
import { db } from "../../firebase";
import Modal from "../components/Modal";
import CategoryCard from "../components/CategoryCard";
import LoadingSpinner from "../components/LoadingSpinner";
import { FaPlus } from "react-icons/fa";

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState("");
  const [newImage, setNewImage] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editingValue, setEditingValue] = useState("");
  const [pageLoading, setPageLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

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

  const fetchCategories = async () => {
    const snapshot = await getDocs(collection(db, "categories"));
    const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })).sort((a, b) => a.name.localeCompare(b.name));
    setCategories(data);
  };

  useEffect(() => {
    setPageLoading(true);
    fetchCategories().finally(() => setPageLoading(false));
  }, []);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategory || !newImage) return alert("Please enter a name and select an image.");
    setActionLoading(true);
    try {
      // ✅ Check if category already exists (case-insensitive)
      const existsQuery = query(
        collection(db, "categories"),
        where("name_lowercase", "==", newCategory.toLowerCase())
      );
      const existingDocs = await getDocs(existsQuery);
      
      if (!existingDocs.empty) {
        alert("A category with this name already exists.");
        setActionLoading(false);
        return;
      }
      
      // If it doesn't exist, proceed to add
      const imageUrl = await uploadImageToCloudinary(newImage);
      await addDoc(collection(db, "categories"), {
        name: newCategory,
        name_lowercase: newCategory.toLowerCase(), // ✅ Store a lowercase version for checking
        imageUrl,
      });
      setNewCategory("");
      setNewImage(null);
      if(document.getElementById('image-input')) {
        document.getElementById('image-input').value = '';
      }
      setIsAddModalOpen(false);
      fetchCategories();
    } catch (err) {
      console.error("Error adding category:", err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenDeleteModal = (category) => {
    setCategoryToDelete(category);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (categoryToDelete) {
      await deleteDoc(doc(db, "categories", categoryToDelete.id));
      fetchCategories();
      setIsDeleteModalOpen(false);
      setCategoryToDelete(null);
    }
  };

  const startEdit = (category) => {
    setEditingId(category.id);
    setEditingValue(category.name);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingValue("");
  };

  const updateCategory = async (id) => {
    if (!editingValue) return;
    await updateDoc(doc(db, "categories", id), { name: editingValue });
    cancelEdit();
    fetchCategories();
  };

  return (
    <div className=" h-[84vh] overflow-y-scroll">
      <div className="flex justify-between items-center mb-6 ">
        <div>
          <h2 className="text-3xl text-primary font-bold">Category Management</h2>
          <p className="text-gray-600">Create, update, and delete your categories.</p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg shadow hover:bg-primary/85 transition"
        >
          <FaPlus />
          Create Category
        </button>
      </div>

      {pageLoading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              isEditing={editingId === cat.id}
              editingValue={editingValue}
              onValueChange={setEditingValue}
              onStartEdit={startEdit}
              onUpdate={updateCategory}
              onCancelEdit={cancelEdit}
              onDelete={handleOpenDeleteModal}
            />
          ))}
        </div>
      )}

      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)}>
        <form onSubmit={handleAddCategory}>
          <h3 className="text-2xl font-bold text-gray-800 mb-4">Add New Category</h3>
          <div className="flex flex-col gap-4">
            <input type="text" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder="Category name..." className="border rounded px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-secondary" required />
            <input id="image-input" type="file" onChange={(e) => setNewImage(e.target.files[0])} className="border rounded px-4 py-2 w-full bg-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-secondary/20 file:text-secondary hover:file:bg-secondary/30" accept="image/*" required />
            <button type="submit" disabled={actionLoading} className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-primary/85 transition disabled:bg-gray-400">
              {actionLoading ? "Uploading..." : "Add Category"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)}>
        <div className="text-center">
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Confirm Deletion</h3>
            <p className="text-gray-600 mb-6">
                Are you sure you want to delete the category <br />
                <span className="font-semibold text-primary">{categoryToDelete?.name}</span>?
            </p>
            <div className="flex justify-center gap-4">
                <button onClick={() => setIsDeleteModalOpen(false)} className="px-6 py-2 rounded-md bg-gray-200 text-gray-800 hover:bg-gray-300 transition">Cancel</button>
                <button onClick={handleConfirmDelete} className="px-6 py-2 rounded-md bg-red-600 text-white hover:bg-red-700 transition">Delete</button>
            </div>
        </div>
      </Modal>
    </div>
  );
};

export default Categories;