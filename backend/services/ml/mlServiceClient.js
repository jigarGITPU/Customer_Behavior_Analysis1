const axios = require('axios');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:5001';

async function callMLService(endpoint, data, timeout = 120000) {
  try {
    const response = await axios.post(`${ML_SERVICE_URL}${endpoint}`, data, {
      timeout,
      headers: { 'Content-Type': 'application/json' }
    });
    const resData = response.data;
    if (resData && resData.success === true && resData.data !== undefined) {
      return resData.data;
    }
    return resData;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.error || `ML Service error: ${error.response.status}`);
    }
    throw new Error(`ML Service unavailable: ${error.message}`);
  }
}

async function checkMLServiceHealth() {
  try {
    const response = await axios.get(`${ML_SERVICE_URL}/health`, { timeout: 5000 });
    return response.data;
  } catch (error) {
    return { available: false, error: error.message };
  }
}

module.exports = { callMLService, checkMLServiceHealth };

