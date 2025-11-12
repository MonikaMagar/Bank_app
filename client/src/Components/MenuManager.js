import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { menuAPI } from '../services/api';
import './MenuManager.css';

// Sample food images from Unsplash
const sampleImages = {
  'Appetizers': 'https://images.unsplash.com/photo-1541014741259-de529411b96a?w=400',
  'Main Course': 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400',
  'Desserts': 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400',
  'Beverages': 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400',
};

const MenuManager = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    category: 'Appetizers',
    description: '',
    price: '',
    imageUrl: '',
    availability: true,
  });

  useEffect(() => {
    fetchMenuItems();
  }, []);

  const fetchMenuItems = async () => {
    try {
      setLoading(true);
      const response = await menuAPI.getAll();
      setMenuItems(response.data.data);
    } catch (error) {
      console.error('Error fetching menu items:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingItem) {
        await menuAPI.update(editingItem._id, formData);
      } else {
        await menuAPI.create(formData);
      }
      
      fetchMenuItems();
      closeModal();
    } catch (error) {
      console.error('Error saving menu item:', error);
      alert('Failed to save menu item');
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      category: item.category,
      description: item.description,
      price: item.price,
      imageUrl: item.imageUrl,
      availability: item.availability,
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await menuAPI.delete(id);
        fetchMenuItems();
      } catch (error) {
        console.error('Error deleting menu item:', error);
        alert('Failed to delete menu item');
      }
    }
  };

  const toggleAvailability = async (id) => {
    try {
      await menuAPI.toggleAvailability(id);
      fetchMenuItems();
    } catch (error) {
      console.error('Error toggling availability:', error);
      alert('Failed to update availability');
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingItem(null);
    setFormData({
      name: '',
      category: 'Appetizers',
      description: '',
      price: '',
      imageUrl: '',
      availability: true,
    });
  };

  const useSampleImage = () => {
    setFormData({
      ...formData,
      imageUrl: sampleImages[formData.category],
    });
  };

  return (
    <div className="menu-manager">
      <div className="manager-header">
        <h2>Menu Items</h2>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          + Add New Item
        </button>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading menu items...</p>
        </div>
      ) : (
        <div className="menu-items-grid">
          {menuItems.map((item) => (
            <motion.div
              key={item._id}
              className="menu-manager-card"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ y: -4 }}
            >
              <div className="manager-card-image">
                <img src={item.imageUrl} alt={item.name} />
                <div className={`availability-badge ${item.availability ? 'available' : 'unavailable'}`}>
                  {item.availability ? 'Available' : 'Unavailable'}
                </div>
              </div>
              <div className="manager-card-content">
                <h3>{item.name}</h3>
                <span className="category-tag">{item.category}</span>
                <p className="description">{item.description}</p>
                <p className="price">₹{item.price}</p>
                <div className="card-actions">
                  <button className="btn-edit" onClick={() => handleEdit(item)}>
                    ✏️ Edit
                  </button>
                  <button
                    className="btn-toggle"
                    onClick={() => toggleAvailability(item._id)}
                  >
                    {item.availability ? '🚫 Disable' : '✓ Enable'}
                  </button>
                  <button className="btn-delete" onClick={() => handleDelete(item._id)}>
                    🗑️ Delete
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <>
            <motion.div
              className="modal-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
            />
            <motion.div
              className="modal-content"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <div className="modal-header">
                <h2>{editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}</h2>
                <button className="close-btn" onClick={closeModal}>✕</button>
              </div>
              <form onSubmit={handleSubmit} className="menu-form">
                <div className="form-group">
                  <label>Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    required
                  >
                    <option value="Appetizers">Appetizers</option>
                    <option value="Main Course">Main Course</option>
                    <option value="Desserts">Desserts</option>
                    <option value="Beverages">Beverages</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows="3"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Price (₹)</label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Image URL</label>
                  <div className="image-input-group">
                    <input
                      type="url"
                      value={formData.imageUrl}
                      onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                      placeholder="https://example.com/image.jpg"
                      required
                    />
                    <button type="button" className="btn-secondary" onClick={useSampleImage}>
                      Use Sample
                    </button>
                  </div>
                </div>

                <div className="form-group checkbox-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={formData.availability}
                      onChange={(e) => setFormData({ ...formData, availability: e.target.checked })}
                    />
                    Available
                  </label>
                </div>

                <div className="form-actions">
                  <button type="button" className="btn-secondary" onClick={closeModal}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    {editingItem ? 'Update' : 'Create'}
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MenuManager;
