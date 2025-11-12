import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { kotAPI } from '../services/api';
import socketService from '../services/socket';
import './KitchenDashboard.css';

const KitchenDashboard = () => {
  const [kots, setKots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchKOTs();
    
    // Connect to socket
    const socket = socketService.connect();
    
    // Listen for new KOTs
    socketService.on('newKOT', (newKot) => {
      setKots(prevKots => [newKot, ...prevKots]);
      // Play notification sound
      playNotificationSound();
    });
    
    // Listen for KOT updates
    socketService.on('kotUpdate', (updatedKot) => {
      setKots(prevKots =>
        prevKots.map(kot => kot._id === updatedKot._id ? updatedKot : kot)
      );
    });
    
    return () => {
      socketService.off('newKOT');
      socketService.off('kotUpdate');
    };
  }, []);

  const fetchKOTs = async () => {
    try {
      setLoading(true);
      const response = await kotAPI.getActive();
      setKots(response.data.data);
    } catch (error) {
      console.error('Error fetching KOTs:', error);
    } finally {
      setLoading(false);
    }
  };

  const playNotificationSound = () => {
    // Simple beep sound using Web Audio API
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  };

  const updateItemStatus = async (kotId, itemId, status) => {
    try {
      await kotAPI.updateItemStatus(kotId, itemId, status);
    } catch (error) {
      console.error('Error updating item status:', error);
      alert('Failed to update status');
    }
  };

  const updateKOTStatus = async (kotId, status) => {
    try {
      await kotAPI.updateStatus(kotId, status);
      if (status === 'Served') {
        setKots(kots.filter(kot => kot._id !== kotId));
      }
    } catch (error) {
      console.error('Error updating KOT status:', error);
      alert('Failed to update status');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return '#F59E0B';
      case 'Preparing': return '#3B82F6';
      case 'Ready': return '#10B981';
      default: return '#6B7280';
    }
  };

  const filteredKots = filter === 'all' 
    ? kots 
    : kots.filter(kot => kot.overallStatus === filter);

  return (
    <div className="kitchen-dashboard">
      <header className="kitchen-header">
        <h1>🍳 Kitchen Dashboard</h1>
        <div className="header-stats">
          <div className="stat-card">
            <span className="stat-number">{kots.length}</span>
            <span className="stat-label">Active Orders</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">
              {kots.filter(k => k.overallStatus === 'Pending').length}
            </span>
            <span className="stat-label">Pending</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">
              {kots.filter(k => k.overallStatus === 'Preparing').length}
            </span>
            <span className="stat-label">Preparing</span>
          </div>
        </div>
      </header>

      <div className="filter-section">
        <button
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All
        </button>
        <button
          className={`filter-btn ${filter === 'Pending' ? 'active' : ''}`}
          onClick={() => setFilter('Pending')}
        >
          Pending
        </button>
        <button
          className={`filter-btn ${filter === 'Preparing' ? 'active' : ''}`}
          onClick={() => setFilter('Preparing')}
        >
          Preparing
        </button>
        <button
          className={`filter-btn ${filter === 'Ready' ? 'active' : ''}`}
          onClick={() => setFilter('Ready')}
        >
          Ready
        </button>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading KOTs...</p>
        </div>
      ) : (
        <div className="kot-grid">
          {filteredKots.map((kot, index) => (
            <motion.div
              key={kot._id}
              className="kot-card"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
            >
              <div className="kot-header-card">
                <div>
                  <h3>Table {kot.tableNo}</h3>
                  <p className="kot-time">
                    {new Date(kot.createdAt).toLocaleTimeString()}
                  </p>
                </div>
                <span
                  className="kot-status-badge"
                  style={{ background: getStatusColor(kot.overallStatus) }}
                >
                  {kot.overallStatus}
                </span>
              </div>

              <div className="kot-items">
                {kot.items.map((item) => (
                  <div key={item._id} className="kot-item">
                    <div className="item-info">
                      <span className="item-quantity">{item.quantity}x</span>
                      <span className="item-name">{item.name}</span>
                    </div>
                    <div className="item-status-buttons">
                      <button
                        className={`status-btn ${item.status === 'Pending' ? 'active' : ''}`}
                        onClick={() => updateItemStatus(kot._id, item._id, 'Pending')}
                        style={{ background: item.status === 'Pending' ? '#F59E0B' : '#e0e0e0' }}
                      >
                        Pending
                      </button>
                      <button
                        className={`status-btn ${item.status === 'Preparing' ? 'active' : ''}`}
                        onClick={() => updateItemStatus(kot._id, item._id, 'Preparing')}
                        style={{ background: item.status === 'Preparing' ? '#3B82F6' : '#e0e0e0' }}
                      >
                        Preparing
                      </button>
                      <button
                        className={`status-btn ${item.status === 'Ready' ? 'active' : ''}`}
                        onClick={() => updateItemStatus(kot._id, item._id, 'Ready')}
                        style={{ background: item.status === 'Ready' ? '#10B981' : '#e0e0e0' }}
                      >
                        Ready
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="kot-actions">
                {kot.overallStatus === 'Ready' && (
                  <button
                    className="btn-primary serve-btn"
                    onClick={() => updateKOTStatus(kot._id, 'Served')}
                  >
                    Mark as Served
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {filteredKots.length === 0 && !loading && (
        <div className="empty-state">
          <p>No KOTs to display</p>
        </div>
      )}
    </div>
  );
};

export default KitchenDashboard;
