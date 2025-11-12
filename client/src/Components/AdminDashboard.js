import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { orderAPI, paymentAPI, menuAPI } from '../services/api';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import MenuManager from './MenuManager';
import OrdersManager from './OrdersManager';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [todayStats, setTodayStats] = useState(null);
  const [paymentStats, setPaymentStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [ordersRes, paymentsRes] = await Promise.all([
        orderAPI.getToday(),
        paymentAPI.getToday(),
      ]);
      
      setTodayStats(ordersRes.data.data);
      setPaymentStats(paymentsRes.data.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const revenueChartOptions = {
    chart: {
      type: 'column',
      backgroundColor: 'transparent',
    },
    title: {
      text: 'Revenue by Payment Method',
      style: { color: '#2B2B2B', fontWeight: '700' }
    },
    xAxis: {
      categories: ['Cash', 'Card', 'UPI'],
      labels: { style: { color: '#666' } }
    },
    yAxis: {
      title: { text: 'Amount (₹)', style: { color: '#666' } },
      labels: { style: { color: '#666' } }
    },
    series: [{
      name: 'Revenue',
      data: paymentStats ? [
        paymentStats.byMethod.Cash || 0,
        paymentStats.byMethod.Card || 0,
        paymentStats.byMethod.UPI || 0,
      ] : [0, 0, 0],
      color: '#FF7A00',
    }],
    credits: { enabled: false },
    legend: { enabled: false }
  };

  const ordersChartOptions = {
    chart: {
      type: 'pie',
      backgroundColor: 'transparent',
    },
    title: {
      text: 'Orders Status',
      style: { color: '#2B2B2B', fontWeight: '700' }
    },
    series: [{
      name: 'Orders',
      data: todayStats ? [
        { name: 'Pending', y: todayStats.pendingOrders, color: '#F59E0B' },
        { name: 'Completed', y: todayStats.completedOrders, color: '#10B981' },
      ] : [],
    }],
    credits: { enabled: false },
    plotOptions: {
      pie: {
        dataLabels: {
          enabled: true,
          format: '{point.name}: {point.y}',
          style: { color: '#2B2B2B', fontWeight: '600' }
        }
      }
    }
  };

  const renderOverview = () => (
    <div className="overview-section">
      <div className="stats-grid">
        <motion.div
          className="stat-card-admin"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="stat-icon" style={{ background: '#FF7A00' }}>💰</div>
          <div className="stat-content">
            <h3>Today's Revenue</h3>
            <p className="stat-value">₹{todayStats?.totalRevenue?.toFixed(2) || 0}</p>
          </div>
        </motion.div>

        <motion.div
          className="stat-card-admin"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="stat-icon" style={{ background: '#3B82F6' }}>📋</div>
          <div className="stat-content">
            <h3>Total Orders</h3>
            <p className="stat-value">{todayStats?.totalOrders || 0}</p>
          </div>
        </motion.div>

        <motion.div
          className="stat-card-admin"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="stat-icon" style={{ background: '#F59E0B' }}>⏳</div>
          <div className="stat-content">
            <h3>Pending Orders</h3>
            <p className="stat-value">{todayStats?.pendingOrders || 0}</p>
          </div>
        </motion.div>

        <motion.div
          className="stat-card-admin"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="stat-icon" style={{ background: '#10B981' }}>✓</div>
          <div className="stat-content">
            <h3>Completed Orders</h3>
            <p className="stat-value">{todayStats?.completedOrders || 0}</p>
          </div>
        </motion.div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <HighchartsReact highcharts={Highcharts} options={revenueChartOptions} />
        </div>
        <div className="chart-card">
          <HighchartsReact highcharts={Highcharts} options={ordersChartOptions} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <h1>🎯 Admin Dashboard</h1>
        <p>Manage your restaurant operations</p>
      </header>

      <div className="admin-tabs">
        <button
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          📊 Overview
        </button>
        <button
          className={`tab-btn ${activeTab === 'menu' ? 'active' : ''}`}
          onClick={() => setActiveTab('menu')}
        >
          🍔 Menu Manager
        </button>
        <button
          className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          📋 Orders
        </button>
      </div>

      <div className="admin-content">
        {loading && activeTab === 'overview' ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading dashboard...</p>
          </div>
        ) : (
          <>
            {activeTab === 'overview' && renderOverview()}
            {activeTab === 'menu' && <MenuManager />}
            {activeTab === 'orders' && <OrdersManager />}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
