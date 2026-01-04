// src/components/Sidebar.jsx
import { MessageSquare, BarChart3, Users, Settings, Package, ShoppingCart, Store, UserCog } from 'lucide-react';
import logoCrecer from '../assets/images/Logo_Crecer.png';

export default function Sidebar({ activeView, setActiveView, currentUser }) {
  console.log('🔍 Sidebar - currentUser:', currentUser);
  console.log('🔍 Sidebar - currentUser.permisos:', currentUser?.permisos);
  
  const menuItems = [
    { id: 'kpis', label: 'KPIs', icon: BarChart3 },
    { id: 'conversations', label: 'Conversaciones', icon: MessageSquare },
    { id: 'contacts', label: 'Contactos', icon: Users },
    { id: 'providers', label: 'Proveedores', icon: Store },
    { id: 'products', label: 'Productos', icon: Package },
    { id: 'sales', label: 'Ventas', icon: ShoppingCart },
    { id: 'users', label: 'Usuarios', icon: UserCog, adminOnly: true },
    { id: 'calificaciones', label: 'Calificar Atenciones', icon: Settings },
  ];

  // ✅ FILTRAR ITEMS SEGÚN ROL Y PERMISOS
  const visibleItems = menuItems.filter(item => {
    // Si es admin, mostrar todo
    if (currentUser?.rol === 'admin') {
      return true;
    }
    
    // Si el item requiere admin y el usuario no lo es, ocultar
    if (item.adminOnly && currentUser?.rol !== 'admin') {
      console.log('❌ Ocultando:', item.label, '- Solo para admin');
      return false;
    }
    
    // Verificar permisos específicos del usuario
    const userPermissions = currentUser?.permisos || {};
    
    // Si tiene permisos y este módulo está deshabilitado, ocultar
    if (Object.keys(userPermissions).length > 0 && !userPermissions[item.id]) {
      console.log('❌ Ocultando:', item.label, '- Sin permiso');
      return false;
    }
    
    return true;
  });
  
  console.log('✅ Items visibles:', visibleItems.map(i => i.label));

  return (
    <div className="w-20 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 text-white flex flex-col items-center py-6 space-y-8 shadow-2xl">
      {/* Logo Editorial Crecer */}
      <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center p-2 shadow-lg hover:scale-105 transition-transform">
        <img 
          src={logoCrecer} 
          alt="Editorial Crecer" 
          className="w-full h-full object-contain"
        />
      </div>

      <nav className="flex flex-col space-y-6 flex-1">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={`
                p-3 rounded-xl transition-all duration-200
                ${isActive 
                  ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg scale-110' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-700/50 hover:scale-105'
                }
              `}
              title={item.label}
            >
              <Icon size={24} />
            </button>
          );
        })}
      </nav>

      {/* Avatar usuario */}
      <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
        <span className="text-sm font-bold text-gray-900">
          {currentUser?.nombre?.charAt(0).toUpperCase() || 'A'}
        </span>
      </div>
    </div>
  );
}