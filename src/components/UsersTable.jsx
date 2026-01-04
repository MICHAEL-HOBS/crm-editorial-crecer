import React, { useState } from 'react';
import { User, Edit, Trash2, Plus, X, Save, Shield, UserCircle, CheckSquare, Square } from 'lucide-react';

export default function UsersTable({ users, currentUser, onAdd, onUpdate, onDelete }) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    nombre: '',
    email: '',
    rol: 'limitado'
  });

  // Estado para permisos
  const [permissions, setPermissions] = useState({
    kpis: true,
    conversations: true,
    contacts: false,
    providers: false,
    products: false,
    sales: false,
    users: false,
    settings: false
  });

  // Módulos disponibles
  const modulesConfig = [
    { id: 'kpis', label: 'KPIs', description: 'Métricas y estadísticas del sistema' },
    { id: 'conversations', label: 'Conversaciones', description: 'Chat con clientes' },
    { id: 'contacts', label: 'Contactos', description: 'Base de datos de clientes' },
    { id: 'providers', label: 'Proveedores', description: 'Gestión de proveedores' },
    { id: 'products', label: 'Productos', description: 'Inventario y precios' },
    { id: 'sales', label: 'Ventas', description: 'Pedidos y confirmaciones' },
    { id: 'users', label: 'Usuarios', description: 'Administración de usuarios' },
    { id: 'settings', label: 'Configuración', description: 'Ajustes del sistema' }
  ];

  const handleAdd = async () => {
    if (!formData.username || !formData.password || !formData.nombre) {
      alert('Usuario, contraseña y nombre son obligatorios');
      return;
    }
    
    try {
      await onAdd(formData);
      setShowAddModal(false);
      setFormData({ username: '', password: '', nombre: '', email: '', rol: 'limitado' });
    } catch (error) {
      alert(error.message || 'Error al agregar usuario');
    }
  };

  const handleEdit = (user) => {
    setSelectedUser(user);
    setFormData({
      username: user.username,
      password: '',
      nombre: user.nombre,
      email: user.email || '',
      rol: user.rol
    });
    setShowEditModal(true);
  };

  const handleUpdate = async () => {
    if (!formData.username || !formData.nombre) {
      alert('Usuario y nombre son obligatorios');
      return;
    }
    
    try {
      const updates = {
        username: formData.username,
        nombre: formData.nombre,
        email: formData.email,
        rol: formData.rol
      };
      
      if (formData.password) {
        updates.password = formData.password;
      }
      
      await onUpdate(selectedUser.id, updates);
      setShowEditModal(false);
      setSelectedUser(null);
      setFormData({ username: '', password: '', nombre: '', email: '', rol: 'limitado' });
    } catch (error) {
      alert(error.message || 'Error al actualizar usuario');
    }
  };

  const handleDelete = async (id, nombre) => {
    if (window.confirm(`¿Eliminar usuario "${nombre}"?`)) {
      try {
        await onDelete(id);
      } catch (error) {
        alert(error.message || 'Error al eliminar usuario');
      }
    }
  };

  // ✅ NUEVO: Manejar permisos
  const handleOpenPermissions = (user) => {
    setSelectedUser(user);
    
    if (user.rol === 'admin') {
      const allPermissions = {};
      modulesConfig.forEach(mod => {
        allPermissions[mod.id] = true;
      });
      setPermissions(allPermissions);
    } else {
      const userPerms = user.permisos || {
        kpis: true,
        conversations: true,
        contacts: false,
        providers: false,
        products: false,
        sales: false,
        users: false,
        settings: false
      };
      setPermissions(userPerms);
    }
    
    setShowPermissionsModal(true);
  };

  const togglePermission = (moduleId) => {
    setPermissions(prev => ({
      ...prev,
      [moduleId]: !prev[moduleId]
    }));
  };

  const handleSavePermissions = async () => {
    try {
      const { api } = await import('../services/api.js');
      await api.updateUserPermissions(selectedUser.id, permissions);
      
      alert('✅ Permisos actualizados correctamente');
      setShowPermissionsModal(false);
      
      window.location.reload();
    } catch (error) {
      alert('Error al actualizar permisos: ' + error.message);
    }
  };

  return (
    <div>
      {/* Botón Agregar */}
      <div className="mb-4 flex justify-end">
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg hover:from-orange-600 hover:to-red-600 transition font-medium shadow-lg"
        >
          <Plus size={20} />
          Agregar Usuario
        </button>
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Usuario</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rol</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {users.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-6 py-8 text-center text-gray-500">No hay usuarios registrados</td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center">
                        <span className="text-sm font-bold text-gray-900">{user.nombre?.charAt(0).toUpperCase()}</span>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {user.username}
                          {user.id === currentUser.id && <span className="ml-2 text-xs text-orange-600">(Tú)</span>}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm text-gray-900">{user.nombre}</div></td>
                  <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm text-gray-600">{user.email || '-'}</div></td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {user.rol === 'admin' ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-gradient-to-r from-yellow-100 to-orange-100 text-orange-800">
                        <Shield size={14} />Administrador
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
                        <User size={14} />Limitado
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {user.activo ? (
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">Activo</span>
                    ) : (
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800">Inactivo</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex gap-2">
                      <button onClick={() => handleOpenPermissions(user)} className="text-orange-600 hover:text-orange-900" title="Gestionar permisos">
                        <Shield size={18} />
                      </button>
                      <button onClick={() => handleEdit(user)} className="text-blue-600 hover:text-blue-900" title="Editar usuario">
                        <Edit size={18} />
                      </button>
                      {user.id !== currentUser.id && (
                        <button onClick={() => handleDelete(user.id, user.nombre)} className="text-red-600 hover:text-red-900" title="Eliminar usuario">
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Agregar */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900">Agregar Usuario</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Usuario *</label>
                <input type="text" value={formData.username} onChange={(e) => setFormData({ ...formData, username: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent" placeholder="Ej: jperez" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña *</label>
                <input type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent" placeholder="••••••••" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre completo *</label>
                <input type="text" value={formData.nombre} onChange={(e) => setFormData({ ...formData, nombre: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent" placeholder="Ej: Juan Pérez" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent" placeholder="juan@ejemplo.com" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rol *</label>
                <select value={formData.rol} onChange={(e) => setFormData({ ...formData, rol: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent">
                  <option value="limitado">Limitado (Permisos personalizados)</option>
                  <option value="admin">Administrador (Acceso completo)</option>
                </select>
              </div>
              <div className="flex gap-2 pt-4">
                <button onClick={handleAdd} className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg hover:from-orange-600 hover:to-red-600 transition font-medium">
                  <Save size={20} />Guardar
                </button>
                <button onClick={() => setShowAddModal(false)} className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-medium">Cancelar</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Editar */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900">Editar Usuario</h3>
              <button onClick={() => setShowEditModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Usuario *</label>
                <input type="text" value={formData.username} onChange={(e) => setFormData({ ...formData, username: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nueva contraseña (dejar vacío para no cambiar)</label>
                <input type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent" placeholder="••••••••" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre completo *</label>
                <input type="text" value={formData.nombre} onChange={(e) => setFormData({ ...formData, nombre: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rol *</label>
                <select value={formData.rol} onChange={(e) => setFormData({ ...formData, rol: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent" disabled={selectedUser?.id === currentUser.id}>
                  <option value="limitado">Limitado (Permisos personalizados)</option>
                  <option value="admin">Administrador (Acceso completo)</option>
                </select>
                {selectedUser?.id === currentUser.id && <p className="text-xs text-gray-500 mt-1">No puedes cambiar tu propio rol</p>}
              </div>
              <div className="flex gap-2 pt-4">
                <button onClick={handleUpdate} className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg hover:from-orange-600 hover:to-red-600 transition font-medium">
                  <Save size={20} />Actualizar
                </button>
                <button onClick={() => setShowEditModal(false)} className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-medium">Cancelar</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ✅ NUEVO: Modal de Permisos */}
      {showPermissionsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Permisos de {selectedUser?.nombre}</h3>
                <p className="text-sm text-gray-600 mt-1">
                  {selectedUser?.rol === 'admin' 
                    ? 'Los administradores tienen acceso a todos los módulos'
                    : 'Selecciona los módulos a los que puede acceder este usuario'}
                </p>
              </div>
              <button onClick={() => setShowPermissionsModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>

            <div className="space-y-3">
              {modulesConfig.map((module) => (
                <div
                  key={module.id}
                  onClick={() => selectedUser?.rol !== 'admin' && togglePermission(module.id)}
                  className={`border rounded-lg p-4 transition-all cursor-pointer
                    ${permissions[module.id] 
                      ? 'bg-gradient-to-r from-orange-50 to-red-50 border-orange-300' 
                      : 'bg-gray-50 border-gray-200 hover:border-gray-300'}
                    ${selectedUser?.rol === 'admin' ? 'opacity-100 cursor-not-allowed' : ''}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-1">
                      {permissions[module.id] ? (
                        <CheckSquare size={20} className="text-orange-600" />
                      ) : (
                        <Square size={20} className="text-gray-400" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{module.label}</h4>
                      <p className="text-sm text-gray-600 mt-1">{module.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {selectedUser?.rol === 'admin' && (
              <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-sm text-yellow-800">⚠️ Los administradores siempre tienen acceso completo a todos los módulos</p>
              </div>
            )}

            <div className="flex gap-2 pt-6">
              {selectedUser?.rol !== 'admin' && (
                <button onClick={handleSavePermissions} className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg hover:from-orange-600 hover:to-red-600 transition font-medium">
                  <Save size={20} />Guardar Permisos
                </button>
              )}
              <button onClick={() => setShowPermissionsModal(false)} className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-medium">
                {selectedUser?.rol === 'admin' ? 'Cerrar' : 'Cancelar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}