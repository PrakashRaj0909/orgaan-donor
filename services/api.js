// API Configuration
// Use your computer's local IP address for Expo Go on physical device
// For Android Emulator, use: http://10.0.2.2:5000/api
// For iOS Simulator, use: http://localhost:5000/api
// For Physical Device, use your computer's IP: http://YOUR_IP:5000/api

// Try this IP first (your WiFi network IP)
const API_URL = 'http://192.168.137.1:5000/api';

// If above doesn't work, try: http://172.168.64.49:5000/api
// Or if testing on emulator: http://10.0.2.2:5000/api

const REQUEST_TIMEOUT = 10000; // 10 seconds timeout

// Helper function to add timeout to fetch requests
const fetchWithTimeout = async (url, options = {}) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new Error('Request timeout. Please check your internet connection.');
    }
    throw error;
  }
};

// API Service for communicating with MongoDB backend
export const apiService = {
  // Donor APIs
  async registerDonor(donorData) {
    try {
      const response = await fetchWithTimeout(`${API_URL}/donors/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(donorData),
      });
      
      if (!response.ok) {
        const error = await response.json();
        return error;
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error registering donor:', error);
      return { 
        success: false, 
        message: error.message || 'Network error. Please check if the server is running.' 
      };
    }
  },

  async loginDonor(email, password) {
    try {
      const response = await fetchWithTimeout(`${API_URL}/donors/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        return error;
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error logging in donor:', error);
      return { 
        success: false, 
        message: error.message || 'Network error. Please check if the server is running.' 
      };
    }
  },

  async getAllDonors() {
    try {
      const response = await fetchWithTimeout(`${API_URL}/donors`);
      const data = await response.json();
      return data.success ? data.donors : [];
    } catch (error) {
      console.error('Error fetching donors:', error);
      return [];
    }
  },

  // Receiver APIs
  async registerReceiver(receiverData) {
    try {
      const response = await fetchWithTimeout(`${API_URL}/receivers/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(receiverData),
      });
      
      if (!response.ok) {
        const error = await response.json();
        return error;
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error registering receiver:', error);
      return { 
        success: false, 
        message: error.message || 'Network error. Please check if the server is running.' 
      };
    }
  },

  async loginReceiver(email, password) {
    try {
      const response = await fetchWithTimeout(`${API_URL}/receivers/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        return error;
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error logging in receiver:', error);
      return { 
        success: false, 
        message: error.message || 'Network error. Please check if the server is running.' 
      };
    }
  },

  async getAllReceivers() {
    try {
      const response = await fetchWithTimeout(`${API_URL}/receivers`);
      const data = await response.json();
      return data.success ? data.receivers : [];
    } catch (error) {
      console.error('Error fetching receivers:', error);
      return [];
    }
  },

  // Health check
  async checkHealth() {
    try {
      const response = await fetchWithTimeout(`${API_URL}/health`);
      return await response.json();
    } catch (error) {
      console.error('API health check failed:', error);
      return { status: 'ERROR', message: 'Cannot connect to server' };
    }
  },
};
