// src/components/ProductCard.jsx
import React from 'react';

const ProductCard = ({ 
  product, 
  categories,
  isEditing, 
  editingProduct, 
  onFieldChange,
  onStartEdit, 
  onUpdate, 
  onCancelEdit, 
  onDelete,
  onToggleActive 
}) => {

  if (isEditing) {
    return (
      <div className="bg-white p-4 rounded-lg shadow-lg flex flex-col gap-2 animate-fade-in-up">
        {/* Editing State */}
        <input type="text" value={editingProduct.name} onChange={(e) => onFieldChange('name', e.target.value)} placeholder="Name" className="border px-2 py-1 rounded w-full"/>
        <textarea value={editingProduct.ingredients} onChange={(e) => onFieldChange('ingredients', e.target.value)} placeholder="Ingredients" className="border px-2 py-1 rounded w-full h-16 resize-none"/>
        <textarea value={editingProduct.description} onChange={(e) => onFieldChange('description', e.target.value)} placeholder="Description" className="border px-2 py-1 rounded w-full h-20 resize-none"/>
        <input type="number" value={editingProduct.price} onChange={(e) => onFieldChange('price', e.target.value)} placeholder="Price" className="border px-2 py-1 rounded w-full"/>
        <select value={editingProduct.category} onChange={(e) => onFieldChange('category', e.target.value)} className="border px-2 py-1 rounded w-full">
          <option value="">Select Category</option>
          {categories.map((cat) => ( <option key={cat.id} value={cat.name}>{cat.name}</option> ))}
        </select>
        <div className="flex justify-end gap-2 mt-2">
          <button onClick={onUpdate} className="bg-green-500 text-white px-4 py-1 rounded-md hover:bg-green-600 transition">Save</button>
          <button onClick={onCancelEdit} className="bg-gray-300 px-4 py-1 rounded-md hover:bg-gray-400 transition">Cancel</button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-4 rounded-lg shadow hover:shadow-lg transition flex flex-col">
      {/* Default Display State */}
      {product.imageUrl && (
        <img src={product.imageUrl} alt={product.name} className="h-40 w-full object-cover rounded-md mb-3"/>
      )}
      <h3 className="text-xl font-bold text-primary">{product.name}</h3>
      <p className="text-gray-500 text-sm mb-2">{product.ingredients}</p>
      <p className="text-gray-700 text-sm flex-grow mb-3">{product.description}</p>
      
      <div className="flex justify-between items-center mb-4">
        <p className="text-primary font-extrabold text-lg">${product.price}</p>
        <span className={`px-2 py-1 rounded-full text-xs font-semibold text-white ${product.active ? "bg-green-500" : "bg-gray-400"}`}>
          {product.active ? "Active" : "Inactive"}
        </span>
      </div>

      <div className="border-t pt-3 flex justify-between items-center">
        <button onClick={() => onToggleActive(product)} className={`px-3 py-1 text-sm rounded-md text-white ${product.active ? "bg-yellow-500 hover:bg-yellow-600" : "bg-green-500 hover:bg-green-600"} transition`}>
          {product.active ? "Deactivate" : "Activate"}
        </button>
        <div className="flex gap-4">
          <button onClick={() => onStartEdit(product)} className="text-blue-600 hover:text-blue-800 font-medium">Edit</button>
          <button onClick={() => onDelete(product)} className="text-red-600 hover:text-red-800 font-medium">Delete</button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;