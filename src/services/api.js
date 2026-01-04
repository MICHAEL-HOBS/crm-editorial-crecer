// src/services/api.js
import axios from 'axios';

const API_URL = 'http://localhost:3002/api';

axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const api = {
  getContacts: async () => {
    const response = await axios.get(`${API_URL}/contacts`);
    return response.data;
  },

  getConversation: async (telefono) => {
    const response = await axios.get(`${API_URL}/conversations/${telefono}`);
    return response.data;
  },

  sendMessage: async (telefono, mensaje) => {
    const response = await axios.post(`${API_URL}/send-message`, {
      telefono,
      mensaje
    });
    return response.data;
  },

  toggleBot: async (telefono, activar) => {
    const response = await axios.post(`${API_URL}/toggle-bot`, {
      telefono,
      activar
    });
    return response.data;
  },

  getMetrics: async () => {
    const response = await axios.get(`${API_URL}/metrics`);
    return response.data;
  },

  getProductos: async () => {
    const response = await axios.get(`${API_URL}/productos`);
    return response.data;
  },

  getPendingSales: async () => {
    const response = await axios.get(`${API_URL}/ventas/pendientes`);
    return response.data;
  },

  confirmSale: async (ventaId, confirmedBy, notas) => {
    const response = await axios.post(`${API_URL}/ventas/${ventaId}/confirmar`, {
      confirmedBy,
      notas
    });
    return response.data;
  },

  cancelSale: async (ventaId, notas) => {
    const response = await axios.post(`${API_URL}/ventas/${ventaId}/cancelar`, {
      notas
    });
    return response.data;
  },

  updateProduct: async (productId, updates) => {
    const response = await axios.patch(`${API_URL}/productos/${productId}`, updates);
    return response.data;
  },

  closeConversation: async (conversacionId, motivo) => {
    const response = await axios.post(`${API_URL}/conversations/${conversacionId}/close`, {
      motivo
    });
    return response.data;
  },

  getSurveyStats: async () => {
    const response = await axios.get(`${API_URL}/encuestas/stats`);
    return response.data;
  },

  getResponseTimeDetails: async () => {
    const response = await axios.get(`${API_URL}/metrics/response-times`);
    return response.data;
  },

  getAttentionVolumeDetails: async () => {
  const response = await axios.get(`${API_URL}/metrics/attention-volume`);
  return response.data;
  },

  getProviders: async () => {
    const response = await axios.get(`${API_URL}/proveedores`);
    return response.data;
  },

  addProvider: async (data) => {
    const response = await axios.post(`${API_URL}/proveedores`, data);
    return response.data;
  },

  updateProvider: async (id, data) => {
    const response = await axios.patch(`${API_URL}/proveedores/${id}`, data);
    return response.data;
  },

  deleteProvider: async (id) => {
    const response = await axios.delete(`${API_URL}/proveedores/${id}`);
    return response.data;
  },

  login: async (username, password) => {
  const response = await axios.post(`${API_URL}/auth/login`, {
    username,
    password
  });
  return response.data;
},

logout: async (token) => {
  const response = await axios.post(`${API_URL}/auth/logout`, {}, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  return response.data;
},

verifySession: async (token) => {
  const response = await axios.get(`${API_URL}/auth/me`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  return response.data;
},

changePassword: async (token, currentPassword, newPassword) => {
  const response = await axios.post(`${API_URL}/auth/change-password`, {
    currentPassword,
    newPassword
  }, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  return response.data;
},

getUsers: async () => {
  const response = await axios.get(`${API_URL}/usuarios`);
  return response.data;
},

createUser: async (data) => {
  const response = await axios.post(`${API_URL}/usuarios`, data);
  return response.data;
},

updateUser: async (id, data) => {
  const response = await axios.patch(`${API_URL}/usuarios/${id}`, data);
  return response.data;
},

deleteUser: async (id) => {
  const response = await axios.delete(`${API_URL}/usuarios/${id}`);
  return response.data;
},

updateUserPermissions: async (id, permisos) => {
  const response = await axios.patch(`${API_URL}/usuarios/${id}/permisos`, { permisos });
  return response.data;
},

sendMediaMessage: async (telefono, file, caption = '') => {
  const formData = new FormData();
  formData.append('telefono', telefono);
  formData.append('file', file);
  formData.append('caption', caption);
  
  const response = await axios.post(`${API_URL}/send-media`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return response.data;
},

getPendingQualifications: async () => {
  const response = await axios.get(`${API_URL}/calificaciones/pendientes`);
  return response.data;
},

getAllQualifications: async (estado = 'todas') => {
  const response = await axios.get(`${API_URL}/calificaciones?estado=${estado}`);
  return response.data;
},

qualifyAttention: async (id, calificacion, calificadoPor, notas = '') => {
  const response = await axios.post(`${API_URL}/calificaciones/${id}/calificar`, {
    calificacion,
    calificadoPor,
    notas
  });
  return response.data;
},

getPrecisionMetrics: async () => {
  const response = await axios.get(`${API_URL}/metrics/precision-respuesta`);
  return response.data;
},

getResolucionAutomaticaMetrics: async () => {
  const response = await axios.get(`${API_URL}/metrics/resolucion-automatica`);
  return response.data;
}
};