// src/App.jsx
import { useState, useEffect } from 'react';
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import KPICards from './components/KPICards';
import { api } from './services/api';
import { socketService } from './services/socket';
import ConversationList from './components/ConversationList';
import ChatWindow from './components/ChatWindow';
import AlertNotification from './components/AlertNotification';
import ContactsTable from './components/ContactsTable';
import ContactDetail from './components/ContactDetail';
import ProductsTable from './components/ProductsTable';
import SalesTable from './components/SalesTable';
import ResponseTimeChart from './components/ResponseTimeChart';
import ResponseTimeDetailModal from './components/ResponseTimeDetailModal';
import AttentionVolumeModal from './components/AttentionVolumeModal';
import ProvidersTable from './components/ProvidersTable';
import UsersTable from './components/UsersTable';
import CalificacionAtenciones from './components/CalificacionAtenciones';
import PrecisionRespuestaModal from './components/PrecisionRespuestaModal';
import ResolucionAutomaticaModal from './components/ResolucionAutomaticaModal';

// Componente para la vista de conversaciones
function ConversationsView() {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);
  const [unreadConversations, setUnreadConversations] = useState([]);
  

  useEffect(() => {
    loadConversations();
    
    const handleNuevoMensaje = (data) => {
      console.log('📩 Nuevo mensaje recibido en App:', data);
      loadConversations();
      
      if (selectedConversation?.id !== data.conversacionId) {
        setUnreadConversations(prev => [...new Set([...prev, data.conversacionId])]);
      }
    };
    
    const handleBotToggled = (data) => {
      console.log('🔄 Bot toggle:', data);
      loadConversations();
    };
    
    const handleAlerta = (alertaData) => {
      console.log('🔔 ========= ALERTA RECIBIDA =========', alertaData);
      
      if (alertaData.tipo === 'solicitud_compra') {
        setAlert(alertaData);
        loadConversations();
      }
    };
    
    // Registrar listeners directamente en el socket
    const socket = socketService.socket;
    
    if (socket) {
      socket.on('nuevo_mensaje', handleNuevoMensaje);
      socket.on('bot_toggled', handleBotToggled);
      socket.on('nueva_alerta', handleAlerta);
      socket.on('nueva-alerta', handleAlerta);
      
      // Debug: escuchar TODOS los eventos
      socket.onAny((eventName, ...args) => {
        console.log('📡 Evento WebSocket recibido:', eventName, args);
      });
      
      console.log('✅ Listeners de App registrados');
    } else {
      console.error('❌ Socket no disponible en App');
    }
    
    return () => {
      if (socket) {
        socket.off('nuevo_mensaje', handleNuevoMensaje);
        socket.off('bot_toggled', handleBotToggled);
        socket.off('nueva_alerta', handleAlerta);
        socket.off('nueva-alerta', handleAlerta);
        socket.offAny();
        console.log('🧹 Listeners de App limpiados');
      }
    };
  }, [selectedConversation]);

  const loadConversations = async () => {
    try {
      const data = await api.getContacts();
      
      // ✅ ORDENAR POR TIMESTAMP MÁS RECIENTE PRIMERO
      const sortedData = data.sort((a, b) => {
        const dateA = new Date(a.ultimoContacto || a.timestamp);
        const dateB = new Date(b.ultimoContacto || b.timestamp);
        return dateB - dateA; // Más reciente primero
      });
      
      setConversations(sortedData);
      setLoading(false);
    } catch (error) {
      console.error('Error al cargar conversaciones:', error);
      setLoading(false);
    }
  };

  const handleSelectConversation = (conv) => {
    setSelectedConversation(conv);
    // Quitar de no leídos
    setUnreadConversations(prev => prev.filter(id => id !== conv.id));
  };

  return (
    <>
      {/* ✅ NUEVO: Notificación flotante */}
      <AlertNotification 
        alert={alert} 
        onClose={() => {
          console.log('🚫 Cerrando alerta');
          setAlert(null);
        }} 
      />
      
      <div className="flex h-[calc(100vh-120px)] bg-gray-100">
        {/* Lista de conversaciones */}
        <div className="w-96 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Conversaciones</h2>
            <p className="text-sm text-gray-600">{conversations.length} activas</p>
          </div>
          
          {loading ? (
            <div className="flex justify-center items-center flex-1">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <ConversationList
              conversations={conversations}
              selectedConversation={selectedConversation}
              onSelectConversation={handleSelectConversation}
              unreadConversations={unreadConversations}  // ✅ NUEVO
            />
          )}
        </div>

        {/* Ventana de chat */}
        <div className="flex-1">
          <ChatWindow
            conversation={selectedConversation}
            onBotToggle={loadConversations}
          />
        </div>
      </div>
    </>
  );
}

// Componente para la vista de contactos
function ContactsView() {
  const [contacts, setContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadContacts();
    
    // Actualizar cada 30 segundos
    const interval = setInterval(loadContacts, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const loadContacts = async () => {
    try {
      const data = await api.getContacts();
      setContacts(data);
      setLoading(false);
    } catch (error) {
      console.error('Error al cargar contactos:', error);
      setLoading(false);
    }
  };

  const handleSelectContact = (contact) => {
    setSelectedContact(contact);
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Contactos</h2>
          <p className="text-gray-600 mt-1">
            Gestiona tu base de clientes y su información
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="bg-blue-50 px-4 py-2 rounded-lg">
            <p className="text-sm text-gray-600">Total de contactos</p>
            <p className="text-2xl font-bold text-blue-600">{contacts.length}</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <>
          <ContactsTable 
            contacts={contacts} 
            onSelectContact={handleSelectContact}
          />
          
          {selectedContact && (
            <ContactDetail
              contact={selectedContact}
              onClose={() => setSelectedContact(null)}
            />
          )}
        </>
      )}
    </div>
  );
}

// Componente para la vista de productos
function ProductsView() {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProducts();
    
    // Actualizar cada 60 segundos
    const interval = setInterval(loadProducts, 60000);
    
    return () => clearInterval(interval);
  }, []);

  const loadProducts = async () => {
    try {
      const data = await api.getProductos();
      setProducts(data);
      setLoading(false);
    } catch (error) {
      console.error('Error al cargar productos:', error);
      setLoading(false);
    }
  };

  const handleSelectProduct = (product) => {
    setSelectedProduct(product);
  };

  const handleUpdateProduct = async (productId, updates) => {
    try {
      await api.updateProduct(productId, updates);
      await loadProducts(); // Recargar productos
      alert('✅ Producto actualizado correctamente');
    } catch (error) {
      console.error('Error al actualizar producto:', error);
      throw error;
    }
  };

  // Calcular estadísticas
  const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
  const valorInventario = products.reduce((sum, p) => sum + (p.precio * p.stock), 0);
  const disponibles = products.filter(p => p.stock > 10).length;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Productos</h2>
          <p className="text-gray-600 mt-1">
            Gestiona tu inventario y precios
          </p>
        </div>
        
        <div className="flex gap-4">
          <div className="bg-blue-50 px-4 py-3 rounded-lg">
            <p className="text-xs text-gray-600">Total productos</p>
            <p className="text-2xl font-bold text-blue-600">{products.length}</p>
          </div>
          <div className="bg-green-50 px-4 py-3 rounded-lg">
            <p className="text-xs text-gray-600">Stock total</p>
            <p className="text-2xl font-bold text-green-600">{totalStock}</p>
          </div>
          <div className="bg-purple-50 px-4 py-3 rounded-lg">
            <p className="text-xs text-gray-600">Valor inventario</p>
            <p className="text-2xl font-bold text-purple-600">S/. {valorInventario.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <ProductsTable 
          products={products} 
          onSelectProduct={handleSelectProduct}
          onUpdateProduct={handleUpdateProduct}
        />
      )}
    </div>
  );
}

// Componente para la vista de ventas
function SalesView() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSales();
    
    // Actualizar cada 10 segundos
    const interval = setInterval(loadSales, 10000);
    
    return () => clearInterval(interval);
  }, []);

  const loadSales = async () => {
    try {
      const data = await api.getPendingSales();
      setSales(data);
      setLoading(false);
    } catch (error) {
      console.error('Error al cargar ventas:', error);
      setLoading(false);
    }
  };

  const handleConfirmSale = async (ventaId, confirmedBy, notas) => {
    try {
      await api.confirmSale(ventaId, confirmedBy, notas);
      await loadSales(); // Recargar ventas
      alert('✅ Venta confirmada. El stock se ha reducido automáticamente.');
    } catch (error) {
      console.error('Error al confirmar venta:', error);
      throw error;
    }
  };

  const handleCancelSale = async (ventaId, notas) => {
    try {
      await api.cancelSale(ventaId, notas);
      await loadSales(); // Recargar ventas
      alert('❌ Venta cancelada.');
    } catch (error) {
      console.error('Error al cancelar venta:', error);
      throw error;
    }
  };

  // Calcular estadísticas
  const totalPendiente = sales.reduce((sum, s) => sum + s.total, 0);
  const cantidadVentas = sales.length;
  const totalItems = sales.reduce((sum, s) => sum + s.items.reduce((itemSum, i) => itemSum + i.cantidad, 0), 0);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Ventas Pendientes</h2>
          <p className="text-gray-600 mt-1">
            Confirma o cancela las ventas de tus clientes
          </p>
        </div>
        
        <div className="flex gap-4">
          <div className="bg-yellow-50 px-4 py-3 rounded-lg border border-yellow-200">
            <p className="text-xs text-gray-600">Ventas pendientes</p>
            <p className="text-2xl font-bold text-yellow-600">{cantidadVentas}</p>
          </div>
          <div className="bg-blue-50 px-4 py-3 rounded-lg border border-blue-200">
            <p className="text-xs text-gray-600">Items totales</p>
            <p className="text-2xl font-bold text-blue-600">{totalItems}</p>
          </div>
          <div className="bg-green-50 px-4 py-3 rounded-lg border border-green-200">
            <p className="text-xs text-gray-600">Total pendiente</p>
            <p className="text-2xl font-bold text-green-600">S/. {totalPendiente.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <SalesTable 
          sales={sales}
          onConfirm={handleConfirmSale}
          onCancel={handleCancelSale}
        />
      )}
    </div>
  );
}

// Componente para la vista de proveedores
function ProvidersView() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProviders();
  }, []);

  const loadProviders = async () => {
    try {
      const data = await api.getProviders();
      setProviders(data);
      setLoading(false);
    } catch (error) {
      console.error('Error al cargar proveedores:', error);
      setLoading(false);
    }
  };

  const handleAddProvider = async (data) => {
    try {
      await api.addProvider(data);
      await loadProviders();
      alert('✅ Proveedor agregado correctamente');
    } catch (error) {
      console.error('Error al agregar proveedor:', error);
      throw error;
    }
  };

  const handleUpdateProvider = async (id, data) => {
    try {
      await api.updateProvider(id, data);
      await loadProviders();
      alert('✅ Proveedor actualizado correctamente');
    } catch (error) {
      console.error('Error al actualizar proveedor:', error);
      throw error;
    }
  };

  const handleDeleteProvider = async (id) => {
    try {
      await api.deleteProvider(id);
      await loadProviders();
      alert('✅ Proveedor eliminado correctamente');
    } catch (error) {
      console.error('Error al eliminar proveedor:', error);
      throw error;
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Proveedores</h2>
        <p className="text-gray-600 mt-1">
          Gestiona tus proveedores. El bot no responderá a sus mensajes.
        </p>
      </div>

      <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            <svg className="w-5 h-5 text-blue-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-medium text-blue-900">Información importante</h3>
            <p className="text-sm text-blue-700 mt-1">
              Los números agregados aquí serán ignorados por el bot. Todos los mensajes de proveedores deberán ser atendidos manualmente.
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <ProvidersTable
          providers={providers}
          onAdd={handleAddProvider}
          onUpdate={handleUpdateProvider}
          onDelete={handleDeleteProvider}
        />
      )}
    </div>
  );
}
// Componente para la vista de usuarios
function UsersView({ currentUser }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const data = await api.getUsers();
      setUsers(data);
      setLoading(false);
    } catch (error) {
      console.error('Error al cargar usuarios:', error);
      setLoading(false);
    }
  };

  const handleAddUser = async (data) => {
    try {
      await api.createUser(data);
      await loadUsers();
      alert('✅ Usuario creado correctamente');
    } catch (error) {
      console.error('Error al crear usuario:', error);
      throw error;
    }
  };

  const handleUpdateUser = async (id, data) => {
    try {
      await api.updateUser(id, data);
      await loadUsers();
      alert('✅ Usuario actualizado correctamente');
    } catch (error) {
      console.error('Error al actualizar usuario:', error);
      throw error;
    }
  };

  const handleDeleteUser = async (id) => {
    try {
      await api.deleteUser(id);
      await loadUsers();
      alert('✅ Usuario eliminado correctamente');
    } catch (error) {
      console.error('Error al eliminar usuario:', error);
      throw error;
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Usuarios</h2>
        <p className="text-gray-600 mt-1">
          Gestiona los usuarios del sistema y sus permisos
        </p>
      </div>

      <div className="mb-4 bg-purple-50 border border-purple-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            <svg className="w-5 h-5 text-purple-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-medium text-purple-900">Roles disponibles</h3>
            <ul className="text-sm text-purple-700 mt-2 space-y-1">
              <li><strong>Administrador:</strong> Acceso completo a todos los módulos</li>
              <li><strong>Limitado:</strong> Solo lectura en módulos permitidos</li>
            </ul>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <UsersTable
          users={users}
          currentUser={currentUser}
          onAdd={handleAddUser}
          onUpdate={handleUpdateUser}
          onDelete={handleDeleteUser}
        />
      )}
    </div>
  );
}
function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeView, setActiveView] = useState('kpis');
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showResponseTimeModal, setShowResponseTimeModal] = useState(false);
  const [showAttentionVolumeModal, setShowAttentionVolumeModal] = useState(false);
  const [showPrecisionRespuestaModal, setShowPrecisionRespuestaModal] = useState(false);
  const [showResolucionAutomaticaModal, setShowResolucionAutomaticaModal] = useState(false);

  // ✅ MONITOREAR CAMBIOS EN currentUser
  useEffect(() => {
    console.log('🔄 currentUser cambió a:', currentUser);
  }, [currentUser]);

  // ✅ VERIFICAR SESIÓN AL CARGAR
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('authToken');
      console.log('🔍 Token encontrado:', !!token);
      
      if (!token) {
        setAuthLoading(false);
        return;
      }
      
      const response = await api.verifySession(token);
      console.log('✅ Respuesta de verifySession:', response);
      console.log('✅ Usuario obtenido:', response.usuario);
      setCurrentUser(response.usuario);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('❌ Error al verificar sesión:', error);
      localStorage.removeItem('authToken');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = async (username, password) => {
    try {
      const response = await api.login(username, password);
      console.log('✅ Login exitoso, respuesta:', response);
      console.log('✅ Usuario:', response.usuario);
      
      localStorage.setItem('authToken', response.token);
      setCurrentUser(response.usuario);
      setIsAuthenticated(true);
      console.log('✅ Estado actualizado');
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Error al iniciar sesión');
    }
  };

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('authToken');
      if (token) {
        await api.logout(token);
      }
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    } finally {
      localStorage.removeItem('authToken');
      setCurrentUser(null);
      setIsAuthenticated(false);
    }
  };

  useEffect(() => {
    // Solo conectar WebSocket si está autenticado
    if (!isAuthenticated) return;
    
    // Conectar WebSocket
    socketService.connect();

    // Cargar métricas iniciales
    loadMetrics();

    // Actualizar métricas cada 10 segundos
    const interval = setInterval(loadMetrics, 10000);

    return () => {
      clearInterval(interval);
      socketService.disconnect();
    };
  }, [isAuthenticated]);

  const loadMetrics = async () => {
    try {
      const data = await api.getMetrics();
      setMetrics(data);
      setLoading(false);
    } catch (error) {
      console.error('Error al cargar métricas:', error);
      setLoading(false);
    }
  };

  // ✅ MOSTRAR LOADING MIENTRAS VERIFICA AUTENTICACIÓN
  if (authLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Verificando sesión...</p>
        </div>
      </div>
    );
  }

  // ✅ MOSTRAR LOGIN SI NO ESTÁ AUTENTICADO
  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  // ✅ MOSTRAR APP SI ESTÁ AUTENTICADO
  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <Sidebar 
        activeView={activeView} 
        setActiveView={setActiveView}
        currentUser={currentUser}
      />

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        {/* Header */}
        <header className="bg-white shadow-sm">
          <div className="px-8 py-4 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Editorial Crecer
              </h1>
              <p className="text-sm text-gray-600">
                Sistema de gestión de conversaciones WhatsApp
              </p>
            </div>
            
            {/* ✅ USUARIO Y BOTÓN LOGOUT */}
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{currentUser?.nombre}</p>
                <p className="text-xs text-gray-500 capitalize">{currentUser?.rol}</p>
              </div>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
              >
                Cerrar Sesión
              </button>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="p-6">
          {activeView === 'kpis' && (
            <>
              <KPICards 
                metrics={metrics}
                onTiempoRespuestaClick={() => setShowResponseTimeModal(true)}
                onVolumenAtencionesClick={() => setShowAttentionVolumeModal(true)}
                onPrecisionRespuestaClick={() => setShowPrecisionRespuestaModal(true)}
                onResolucionAutomaticaClick={() => setShowResolucionAutomaticaModal(true)}
              />
              
              <ResponseTimeDetailModal
                isOpen={showResponseTimeModal}
                onClose={() => setShowResponseTimeModal(false)}
              />

              <AttentionVolumeModal
                isOpen={showAttentionVolumeModal}
                onClose={() => setShowAttentionVolumeModal(false)}
              />

              <PrecisionRespuestaModal
                isOpen={showPrecisionRespuestaModal}
                onClose={() => setShowPrecisionRespuestaModal(false)}
              />

              <ResolucionAutomaticaModal
                isOpen={showResolucionAutomaticaModal}
                onClose={() => setShowResolucionAutomaticaModal(false)}
              />
            </>
          )}

          {activeView === 'conversations' && (
            <ConversationsView />
          )}

          {activeView === 'contacts' && (
            <ContactsView />
          )}

          {activeView === 'products' && (
            <ProductsView />
          )}

          {activeView === 'sales' && (
            <SalesView />
          )}

          {activeView === 'providers' && (
            <ProvidersView />
          )}

          {activeView === 'users' && currentUser?.rol === 'admin' && (
            <UsersView currentUser={currentUser} />
          )}

          {activeView === 'calificaciones' && (
            <CalificacionAtenciones currentUser={currentUser} />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;