// src/components/ProductsTable.jsx
import { useState, useRef, useEffect } from 'react';
import { Book, Search, AlertCircle, CheckCircle, MoreVertical, Edit, DollarSign, History, Power } from 'lucide-react';
import ProductEditModal from './ProductEditModal';

export default function ProductsTable({ products, onSelectProduct, onUpdateProduct }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStock, setFilterStock] = useState('todos');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [modalMode, setModalMode] = useState(null);
  const [openMenuId, setOpenMenuId] = useState(null);
  const menuRef = useRef(null);

  // Cerrar menú al hacer click fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpenMenuId(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filtrar productos
  const productosFiltrados = products.filter(product => {
    const matchSearch = 
      product.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.categoria?.toLowerCase().includes(searchTerm.toLowerCase());
    
    let matchStock = true;
    if (filterStock === 'disponible') {
      matchStock = product.stock > 10;
    } else if (filterStock === 'bajo') {
      matchStock = product.stock > 0 && product.stock <= 10;
    } else if (filterStock === 'agotado') {
      matchStock = product.stock === 0;
    }
    
    return matchSearch && matchStock;
  });

  // Calcular totales
  const disponibles = products.filter(p => p.stock > 10).length;
  const bajoStock = products.filter(p => p.stock > 0 && p.stock <= 10).length;
  const agotados = products.filter(p => p.stock === 0).length;

  // Determinar color del badge de stock
  const getStockBadge = (stock) => {
    if (stock === 0) {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700 border border-red-300">
          <AlertCircle size={14} className="mr-1" />
          Agotado
        </span>
      );
    } else if (stock <= 10) {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700 border border-yellow-300">
          <AlertCircle size={14} className="mr-1" />
          Bajo stock ({stock})
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 border border-green-300">
          <CheckCircle size={14} className="mr-1" />
          Disponible ({stock})
        </span>
      );
    }
  };

  const handleMenuAction = (product, action) => {
    setSelectedProduct(product);
    setModalMode(action);
    setOpenMenuId(null);
  };

  const handleSaveProduct = async (updates) => {
    try {
      await onUpdateProduct(selectedProduct.id, updates);
      setSelectedProduct(null);
      setModalMode(null);
    } catch (error) {
      throw error;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow">
      {/* Filtros y búsqueda */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Búsqueda */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Buscar por nombre o categoría..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Filtro por stock */}
          <div className="flex gap-2">
            <button
              onClick={() => setFilterStock('todos')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                filterStock === 'todos'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Todos ({products.length})
            </button>
            <button
              onClick={() => setFilterStock('disponible')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                filterStock === 'disponible'
                  ? 'bg-green-600 text-white'
                  : 'bg-green-50 text-green-700 hover:bg-green-100'
              }`}
            >
              Disponibles ({disponibles})
            </button>
            <button
              onClick={() => setFilterStock('bajo')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                filterStock === 'bajo'
                  ? 'bg-yellow-600 text-white'
                  : 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100'
              }`}
            >
              Bajo stock ({bajoStock})
            </button>
            <button
              onClick={() => setFilterStock('agotado')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                filterStock === 'agotado'
                  ? 'bg-red-600 text-white'
                  : 'bg-red-50 text-red-700 hover:bg-red-100'
              }`}
            >
              Agotados ({agotados})
            </button>
          </div>
        </div>
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Producto
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Categoría
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Precio
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Stock
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {productosFiltrados.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                  No se encontraron productos
                </td>
              </tr>
            ) : (
              productosFiltrados.map((product) => (
                <tr 
                  key={product.id}
                  className="hover:bg-gray-50 transition"
                >
                  {/* Producto */}
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-br from-green-500 to-blue-600 rounded-lg flex items-center justify-center text-white">
                        <Book size={20} />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {product.nombre}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Categoría */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-600">
                      {product.categoria || 'Sin categoría'}
                    </div>
                  </td>

                  {/* Precio */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-semibold text-gray-900">
                      S/. {product.precio.toFixed(2)}
                    </div>
                  </td>

                  {/* Stock */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStockBadge(product.stock)}
                  </td>

                  {/* Acciones */}
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm relative">
                    <button
                      onClick={() => setOpenMenuId(openMenuId === product.id ? null : product.id)}
                      className="p-2 hover:bg-gray-100 rounded-lg transition"
                    >
                      <MoreVertical size={20} className="text-gray-600" />
                    </button>

                    {/* Menú desplegable */}
                    {openMenuId === product.id && (
                      <div 
                        ref={menuRef}
                        className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 z-10"
                      >
                        <button
                          onClick={() => handleMenuAction(product, 'stock')}
                          className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-left transition"
                        >
                          <Edit size={18} className="text-blue-600" />
                          <span className="text-sm font-medium text-gray-700">Editar stock</span>
                        </button>
                        <button
                          onClick={() => handleMenuAction(product, 'price')}
                          className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-left transition"
                        >
                          <DollarSign size={18} className="text-green-600" />
                          <span className="text-sm font-medium text-gray-700">Editar precio</span>
                        </button>
                        <button
                          onClick={() => handleMenuAction(product, 'history')}
                          className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-left transition"
                        >
                          <History size={18} className="text-purple-600" />
                          <span className="text-sm font-medium text-gray-700">Ver historial</span>
                        </button>
                        <button
                          onClick={() => handleMenuAction(product, 'toggle')}
                          className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-left transition border-t border-gray-200"
                        >
                          <Power size={18} className={product.activo ? 'text-red-600' : 'text-gray-600'} />
                          <span className="text-sm font-medium text-gray-700">
                            {product.activo ? 'Desactivar' : 'Activar'}
                          </span>
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer con total */}
      <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
        <p className="text-sm text-gray-600">
          Mostrando <span className="font-semibold">{productosFiltrados.length}</span> de{' '}
          <span className="font-semibold">{products.length}</span> productos
        </p>
      </div>

      {/* Modal */}
      {selectedProduct && (modalMode === 'stock' || modalMode === 'price') && (
        <ProductEditModal
          product={selectedProduct}
          mode={modalMode}
          onClose={() => {
            setSelectedProduct(null);
            setModalMode(null);
          }}
          onSave={handleSaveProduct}
        />
      )}

      {/* Modal de Historial (placeholder) */}
      {selectedProduct && modalMode === 'history' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-6">
            <h2 className="text-xl font-bold mb-4">Historial de Ventas - {selectedProduct.nombre}</h2>
            <p className="text-gray-600">Funcionalidad en desarrollo...</p>
            <button
              onClick={() => {
                setSelectedProduct(null);
                setModalMode(null);
              }}
              className="mt-4 px-6 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}