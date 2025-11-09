import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useEffect, useState } from 'react';
import { apiService } from '../services/api';

export const DataContext = createContext();

// Storage keys for local cache
const DONORS_KEY = '@organdonor_donors';
const RECEIVERS_KEY = '@organdonor_receivers';

export const DataProvider = ({ children }) => {
  const [donors, setDonors] = useState([]);
  const [receivers, setReceivers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load data from MongoDB backend when app starts
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      
      // Try to fetch from MongoDB backend first
      const [fetchedDonors, fetchedReceivers] = await Promise.all([
        apiService.getAllDonors(),
        apiService.getAllReceivers()
      ]);

      // Update state with MongoDB data
      setDonors(fetchedDonors);
      setReceivers(fetchedReceivers);

      // Cache data locally for offline access
      await AsyncStorage.setItem(DONORS_KEY, JSON.stringify(fetchedDonors));
      await AsyncStorage.setItem(RECEIVERS_KEY, JSON.stringify(fetchedReceivers));
      
    } catch (error) {
      console.error('Error loading data from MongoDB, using local cache:', error);
      
      // Fallback to AsyncStorage if MongoDB is unavailable
      const [donorsData, receiversData] = await Promise.all([
        AsyncStorage.getItem(DONORS_KEY),
        AsyncStorage.getItem(RECEIVERS_KEY)
      ]);

      if (donorsData) setDonors(JSON.parse(donorsData));
      if (receiversData) setReceivers(JSON.parse(receiversData));
    } finally {
      setIsLoading(false);
    }
  };

  // Check if user exists with email
  const findUserByEmail = (email, role) => {
    const users = role === 'donor' ? donors : receivers;
    return users.find(user => user.email.toLowerCase() === email.toLowerCase());
  };

  // Login function
  const loginUser = async (email, password, role) => {
    try {
      // Call MongoDB backend API
      const result = role === 'donor' 
        ? await apiService.loginDonor(email, password)
        : await apiService.loginReceiver(email, password);
      
      return result;
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: 'Login failed. Please try again.' };
    }
  };

  // Register function
  const registerUser = async (details, role) => {
    try {
      // Call MongoDB backend API
      const result = role === 'donor'
        ? await apiService.registerDonor(details)
        : await apiService.registerReceiver(details);

      if (result.success) {
        // Reload data from backend to update local state
        await loadData();
      }

      return result;
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, message: 'Registration failed. Please try again.' };
    }
  };

  // Legacy functions (kept for backward compatibility)
  const addDonor = async (details) => {
    try {
      const result = await apiService.registerDonor(details);
      if (result.success) {
        await loadData();
      }
    } catch (error) {
      console.error('Error saving donor:', error);
    }
  };

  const addReceiver = async (details) => {
    try {
      const result = await apiService.registerReceiver(details);
      if (result.success) {
        await loadData();
      }
    } catch (error) {
      console.error('Error saving receiver:', error);
    }
  };

  // Additional database functions
  const clearAllData = async () => {
    try {
      await AsyncStorage.multiRemove([DONORS_KEY, RECEIVERS_KEY]);
      setDonors([]);
      setReceivers([]);
    } catch (error) {
      console.error('Error clearing data:', error);
    }
  };

  const deleteDonor = async (id) => {
    try {
      const updatedDonors = donors.filter(donor => donor._id !== id);
      setDonors(updatedDonors);
      await AsyncStorage.setItem(DONORS_KEY, JSON.stringify(updatedDonors));
    } catch (error) {
      console.error('Error deleting donor:', error);
    }
  };

  const deleteReceiver = async (id) => {
    try {
      const updatedReceivers = receivers.filter(receiver => receiver._id !== id);
      setReceivers(updatedReceivers);
      await AsyncStorage.setItem(RECEIVERS_KEY, JSON.stringify(updatedReceivers));
    } catch (error) {
      console.error('Error deleting receiver:', error);
    }
  };

  // Refresh data from server
  const refreshData = async () => {
    await loadData();
  };

  return (
    <DataContext.Provider value={{ 
      donors, 
      receivers, 
      addDonor, 
      addReceiver,
      loginUser,
      registerUser,
      deleteDonor,
      deleteReceiver,
      clearAllData,
      refreshData,
      isLoading
    }}>
      {children}
    </DataContext.Provider>
  );
};