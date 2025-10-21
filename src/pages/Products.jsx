// src/pages/Products.jsx
import { useEffect, useState, useMemo } from "react"; // Corrected import
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc } from "firebase/firestore";
import { db } from "../../firebase";
import Modal from "../components/Modal";
import ProductCard from "../components/ProductCard";
import LoadingSpinner from "../components/LoadingSpinner";
import { FaPlus } from "react-icons/fa";

const uploadImageToCloudinary = async (file) => {
  const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
    method: "POST",
    body: formData,
  });

  const data = await res.json();
  return data.secure_url;
};

const Products = () => {
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  
  const [newProduct, setNewProduct] = useState({
    name: "", ingredients: "", description: "", price: "", category: "", subcategory: "", active: true,
  });
  const [newImageFile, setNewImageFile] = useState(null);

  const [editingId, setEditingId] = useState(null);
  const [editingProduct, setEditingProduct] = useState({});

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setPageLoading(true);
      try {
        const categoriesPromise = getDocs(collection(db, "categories"));
        const subcategoriesPromise = getDocs(collection(db, "subcategories"));
        const productsPromise = getDocs(collection(db, "products"));

        const [catSnapshot, subcatSnapshot, prodSnapshot] = await Promise.all([
            categoriesPromise, subcategoriesPromise, productsPromise
        ]);
        
        setCategories(catSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })).sort((a,b) => a.name.localeCompare(b.name)));
        setSubcategories(subcatSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
        setProducts(prodSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));

      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setPageLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredSubcategories = useMemo(() => {
    if (!newProduct.category) return [];
    return subcategories.filter(sub => sub.parentCategory === newProduct.category);
  }, [newProduct.category, subcategories]);

  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.category || !newProduct.subcategory || !newProduct.price || !newImageFile) {
      alert("Name, category, subcategory, price, and image are required!");
      return;
    }
    setActionLoading(true);
    try {
      const imageUrl = await uploadImageToCloudinary(newImageFile);
      
      const categoryName = categories.find(c => c.id === newProduct.category)?.name || '';
      const subcategoryName = subcategories.find(s => s.id === newProduct.subcategory)?.name || '';

      await addDoc(collection(db, "products"), { 
        ...newProduct, 
        imageUrl,
        categoryName, // Store names for easier display later
        subcategoryName,
      });

      setNewProduct({ name: "", ingredients: "", description: "", price: "", category: "", subcategory: "", active: true });
      setNewImageFile(null);
      if(document.getElementById('product-image-input')) {
        document.getElementById('product-image-input').value = '';
      }
      setIsAddModalOpen(false);
      
      // Manually refetch products to show the new one
      const snapshot = await getDocs(collection(db, "products"));
      setProducts(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));

    } catch (err) {
      console.error("Error adding product:", err);
      alert("Failed to add product.");
    } finally {
      setActionLoading(false);
    }
  };

  const startEdit = (product) => { /* ...no changes here... */ };
  const cancelEdit = () => { /* ...no changes here... */ };
  const handleEditingFieldChange = (field, value) => { /* ...no changes here... */ };
  const updateProduct = async () => { /* ...no changes here... */ };
  const handleOpenDeleteModal = (product) => { /* ...no changes here... */ };
  const confirmDeleteProduct = async () => { /* ...no changes here... */ };
  const toggleActive = async (product) => { /* ...no changes here... */ };
  
  // ✅ NEW: Improved grouping logic
  const groupedProducts = useMemo(() => {
    return categories.map(cat => {
      const subcategoriesForCategory = subcategories
        .filter(sub => sub.parentCategory === cat.id)
        .map(sub => ({
          ...sub,
          products: products.filter(prod => prod.subcategory === sub.id)
        }))
        .filter(sub => sub.products.length > 0);

      return {
        ...cat,
        subcategories: subcategoriesForCategory
      };
    }).filter(cat => cat.subcategories.length > 0);
  }, [categories, subcategories, products]);


  return (
    <div className="h-[84vh] overflow-y-scroll">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-3xl text-primary font-bold">Product Management</h2>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg shadow hover:bg-primary/85 transition"
        >
          <FaPlus /> Create Product
        </button>
      </div>

      {pageLoading ? (
        <LoadingSpinner />
      ) : (
        // ✅ NEW: Render logic with nested subcategories
        groupedProducts.map((cat) => (
          <div key={cat.id} className="mb-10 animate-fade-in-up">
            <h3 className="text-3xl font-extrabold mb-6 border-b-4 border-secondary pb-3 text-primary tracking-wide">
              {cat.name}
            </h3>
            {cat.subcategories.map(sub => (
              <div key={sub.id} className="mb-8">
                <h4 className="text-xl font-semibold mb-4 text-gray-700">{sub.name}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {sub.products.map((prod) => (
                    <ProductCard key={prod.id} product={prod} categories={categories} isEditing={editingId === prod.id} editingProduct={editingProduct} onFieldChange={handleEditingFieldChange} onStartEdit={startEdit} onUpdate={updateProduct} onCancelEdit={cancelEdit} onDelete={handleOpenDeleteModal} onToggleActive={toggleActive} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ))
      )}

      {/* MODIFIED ADD PRODUCT MODAL */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)}>
        <form onSubmit={handleAddProduct} className="flex flex-col gap-4">
          <h3 className="text-2xl font-bold text-gray-800 mb-2">Add New Product</h3>
          <input type="text" placeholder="Name*" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} className="border rounded px-3 py-2 w-full" required/>
          <textarea placeholder="Ingredients..." value={newProduct.ingredients} onChange={(e) => setNewProduct({ ...newProduct, ingredients: e.target.value })} className="border rounded px-3 py-2 w-full h-20" />
          <input type="number" placeholder="Price*" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} className="border rounded px-3 py-2 w-full" required/>
          
          <select 
            value={newProduct.category} 
            onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value, subcategory: "" })} 
            className="border rounded px-3 py-2 w-full bg-white"
            required
          >
            <option value="">Select Category*</option>
            {categories.map((cat) => (<option key={cat.id} value={cat.id}>{cat.name}</option>))}
          </select>

          <select 
            value={newProduct.subcategory} 
            onChange={(e) => setNewProduct({ ...newProduct, subcategory: e.target.value })} 
            className="border rounded px-3 py-2 w-full bg-white disabled:bg-gray-200"
            disabled={!newProduct.category || filteredSubcategories.length === 0}
            required
          >
            <option value="">Select Subcategory*</option>
            {filteredSubcategories.map((sub) => (<option key={sub.id} value={sub.id}>{sub.name}</option>))}
          </select>

          <input id="product-image-input" type="file" accept="image/*" onChange={(e) => setNewImageFile(e.target.files[0])} className="border rounded px-3 py-2 w-full file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-secondary/20 file:text-secondary hover:file:bg-secondary/30" required/>
          
          <button type="submit" disabled={actionLoading} className="mt-2 bg-primary text-white px-6 py-2 rounded-lg hover:bg-primary/85 transition disabled:bg-gray-400">
            {actionLoading ? "Uploading..." : "Add Product"}
          </button>
        </form>
      </Modal>
      {/* ...Delete Modal is unchanged... */}
    </div>
  );
};

export default Products;  