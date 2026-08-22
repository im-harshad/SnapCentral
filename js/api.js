/**
 * SNAPCENTRAL — Centralized API Client & Fetch Helper
 */

const API = {
  async get(endpoint) {
    try {
      const res = await fetch(endpoint, {
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      return data;
    } catch (err) {
      console.error(`[API GET ${endpoint} Error]:`, err);
      return { success: false, message: 'Network or server error. Please try again.' };
    }
  },

  async post(endpoint, body) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      return data;
    } catch (err) {
      console.error(`[API POST ${endpoint} Error]:`, err);
      return { success: false, message: 'Network or server error. Please try again.' };
    }
  },

  async patch(endpoint, body) {
    try {
      const res = await fetch(endpoint, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      return data;
    } catch (err) {
      console.error(`[API PATCH ${endpoint} Error]:`, err);
      return { success: false, message: 'Network or server error. Please try again.' };
    }
  },

  async delete(endpoint) {
    try {
      const res = await fetch(endpoint, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      return data;
    } catch (err) {
      console.error(`[API DELETE ${endpoint} Error]:`, err);
      return { success: false, message: 'Network or server error. Please try again.' };
    }
  },

  async uploadFile(endpoint, formData) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      return data;
    } catch (err) {
      console.error(`[API UPLOAD ${endpoint} Error]:`, err);
      return { success: false, message: 'File upload failed. Please try again.' };
    }
  },
};

window.API = API;
