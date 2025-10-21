// src/components/Modal.jsx
import { useEffect } from "react";
import { IoMdClose } from "react-icons/io";

const Modal = ({ isOpen, onClose, children }) => {
  // Effect to handle the 'Escape' key press for closing the modal
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    
    // Add event listener when the modal is open
    if (isOpen) {
      window.addEventListener('keydown', handleEscape);
    }

    // Cleanup function to remove the event listener
    return () => {
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  // If the modal isn't open, render nothing.
  if (!isOpen) return null;

  return (
    // The Modal Overlay
    <div
      onClick={onClose} // Close modal when overlay is clicked
      className="fixed inset-0 bg-black/75 bg-opacity-60 z-50 flex justify-center items-center p-4 transition-opacity duration-300"
      aria-modal="true"
      role="dialog"
    >
      {/* The Modal Content */}
      <div
        onClick={(e) => e.stopPropagation()} // Prevents closing when clicking inside the modal content
        className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 relative animate-fade-in-up"
      >
        {/* The Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-800 transition-colors"
          aria-label="Close modal"
        >
          <IoMdClose size={24} />
        </button>

        {/* The content passed into the modal */}
        {children}
      </div>
    </div>
  );
};

export default Modal;