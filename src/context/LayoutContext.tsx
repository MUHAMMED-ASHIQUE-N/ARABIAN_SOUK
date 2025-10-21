// src/context/LayoutContext.tsx
import { createContext, useState, useContext, ReactNode } from 'react';

// Define the shape of the context data
interface LayoutContextType {
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
}

// Create the context with a default value
const LayoutContext = createContext<LayoutContextType | undefined>(undefined);

// Create a provider component
export const LayoutProvider = ({ children }: { children: ReactNode }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <LayoutContext.Provider value={{ isSidebarOpen, toggleSidebar }}>
      {children}
    </LayoutContext.Provider>
  );
};

// Create a custom hook for easy access to the context
export const useLayout = () => {
  const context = useContext(LayoutContext);
  if (context === undefined) {
    throw new Error('useLayout must be used within a LayoutProvider');
  }
  return context;
};