// src/components/CategoryCard.jsx
import React from 'react';
import { FaEdit } from "react-icons/fa";
import { MdDelete } from "react-icons/md";

const CategoryCard = ({ 
  category, 
  isEditing, 
  editingValue, 
  onValueChange, 
  onStartEdit, 
  onUpdate, 
  onCancelEdit, 
  onDelete 
}) => {

  if (isEditing) {
    return (
      <div className="bg-white p-4 rounded-lg shadow-lg flex flex-col justify-between animate-fade-in-up">
        {/* Editing State */}
        <input
          type="text"
          value={editingValue}
          onChange={(e) => onValueChange(e.target.value)}
          className="border px-2 py-1 rounded focus:outline-none focus:ring-2 focus:ring-secondary mb-2 w-full"
          autoFocus
        />
        <div className="flex justify-end gap-2 mt-2">
          <button
            onClick={() => onUpdate(category.id)}
            className="bg-green-500 text-white px-4 py-1 rounded-md hover:bg-green-600 transition"
          >
            Save
          </button>
          <button
            onClick={onCancelEdit}
            className="bg-gray-300 px-4 py-1 rounded-md hover:bg-gray-400 transition"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-4 rounded-lg shadow hover:shadow-lg transition flex flex-col justify-between animate-fade-in-up">
      {/* Default Display State */}
      <div>
        {category.imageUrl && (
          <img
            src={category.imageUrl}
            alt={category.name}
            className="w-full h-40 object-cover rounded-md mb-3"
          />
        )}
        <h3 className="text-xl font-bold text-primary mb-2 truncate">
          {category.name}
        </h3>
      </div>
      <div className="flex justify-end gap-4 mt-4">
        <button
          onClick={() => onStartEdit(category)}
          className="text-blue-600 hover:text-blue-800 transition"
          aria-label={`Edit ${category.name}`}
        >
          <FaEdit size={20} />
        </button>
        <button
          onClick={() => onDelete(category)}
          className="text-red-600 hover:text-red-800 transition"
          aria-label={`Delete ${category.name}`}
        >
          <MdDelete size={20} />
        </button>
      </div>
    </div>
  );
};

export default CategoryCard;