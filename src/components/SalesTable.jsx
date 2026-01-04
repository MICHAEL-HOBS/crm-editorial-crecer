// src/components/SalesTable.jsx
import { useState, useEffect } from 'react';
import { ShoppingCart, User, Calendar, Package, DollarSign, CheckCircle, XCircle, AlertCircle, Plus, Minus, Trash2, PlusCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';

export default function SalesTable({ sales, onConfirm, onCancel, products }) {
  const [selectedSale, setSelectedSale] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [notas, setNotas] = useState('');
  const [processing, setProcessing] = useState(false);
  
  // Estados para edición
  const [editedItems, setEditedItems] = useState([]);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [searchProduct, setSearchProduct] = useState('');
  const [availableProducts, setAvailableProducts] = useState([]);

  useEffect(() => {
    if (selectedSale) {
      // Inicializar items editables
      setEditedItems(selectedSale.items.map(item => ({
        ...item,
        cantidadEditada: item.cantidad
      })));
    }
  }, [selectedSale]);

  useEffect(() => {
    // Cargar productos disponibles
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const response = await fetch('http://localhost:3002/api/productos');
      const data = await response.json();
      setAvailableProducts(data);
    } catch (error) {
      console.error('Error al cargar productos:', error);
    }
  };

  const handleQuantityChange = (itemId, delta) => {
    setEditedItems(prev => prev.map(item => {
      if (item.id === itemId) {
        const newQuantity = Math.max(1, item.cantidadEditada + delta);
        return {
          ...item,
          cantidadEditada: newQuantity,
          subtotal: item.precioUnit * newQuantity
        };
      }
      return item;
    }));
  };

  const handleRemoveItem = (itemId) => {
    if (editedItems.length === 1) {
      alert('No puedes eliminar todos los productos. Cancela la venta si no deseas continuar.');
      return;
    }
    setEditedItems(prev => prev.filter(item => item.id !== itemId));
  };

  const handleAddProduct = (product) => {
    // Verificar si ya existe
    const exists = editedItems.find(item => item.productoId === product.id);
    
    if (exists) {
      // Aumentar cantidad
      handleQuantityChange(exists.id, 1);
    } else {
      // Agregar nuevo item
      const newItem = {
        id: Date.now(), // ID temporal
        productoId: product.id,
        productoNombre: product.nombre,
        cantidad: 1,
        cantidadEditada: 1,
        precioUnit: product.precio,
        subtotal: product.precio,
        stockReducido: false
      };
      setEditedItems(prev => [...prev, newItem]);
    }
    
    setSearchProduct('');
    setShowAddProduct(false);
  };

  const calculateTotal = () => {
    return editedItems.reduce((sum, item) => sum + item.subtotal, 0);
  };

  const handleConfirm = async () => {
    if (!selectedSale) return;
    
    setProcessing(true);
    try {
      // Preparar datos actualizados
      const updatedSale = {
        ...selectedSale,
        items: editedItems.map(item => ({
          productoId: item.productoId,
          productoNombre: item.productoNombre,
          cantidad: item.cantidadEditada,
          precioUnit: item.precioUnit,
          subtotal: item.precioUnit * item.cantidadEditada
        })),
        total: calculateTotal()
      };
      
      await onConfirm(selectedSale.id, 'admin', notas, updatedSale);
      setShowConfirmModal(false);
      setSelectedSale(null);
      setNotas('');
      setEditedItems([]);
    } catch (error) {
      alert('Error al confirmar la venta');
    } finally {
      setProcessing(false);
    }
  };

  const handleCancel = async () => {
    if (!selectedSale) return;
    
    setProcessing(true);
    try {
      await onCancel(selectedSale.id, notas);
      setShowCancelModal(false);
      setSelectedSale(null);
      setNotas('');
    } catch (error) {
      alert('Error al cancelar la venta');
    } finally {
      setProcessing(false);
    }
  };

  const filteredProducts = availableProducts.filter(p => 
    p.nombre.toLowerCase().includes(searchProduct.toLowerCase()) && p.stock > 0
  );

  return (
    <div className="bg-white rounded-lg shadow">
      {/* Tabla */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Cliente
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Productos
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Total
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Fecha
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Estado
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sales.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                  <AlertCircle size={48} className="mx-auto mb-4 text-gray-300" />
                  <p className="text-lg font-medium">No hay ventas pendientes</p>
                  <p className="text-sm">Las ventas aparecerán aquí cuando los clientes soliciten pago</p>
                </td>
              </tr>
            ) : (
              sales.map((sale) => (
                <tr key={sale.id} className="hover:bg-gray-50 transition">
                  {/* Cliente */}
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                        {sale.cliente.nombre.charAt(0).toUpperCase()}
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {sale.cliente.nombre}
                        </div>
                        <div className="text-sm text-gray-500">
                          {sale.cliente.telefono}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Productos */}
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      {sale.items.map((item, idx) => (
                        <div key={idx} className="text-sm text-gray-900">
                          <span className="font-medium">{item.cantidad}x</span> {item.productoNombre}
                        </div>
                      ))}
                    </div>
                  </td>

                  {/* Total */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-lg font-bold text-green-600">
                      S/. {sale.total.toFixed(2)}
                    </div>
                  </td>

                  {/* Fecha */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar size={16} className="mr-2" />
                      {formatDistanceToNow(new Date(sale.createdAt), { addSuffix: true, locale: es })}
                    </div>
                  </td>

                  {/* Estado */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-300">
                      <AlertCircle size={14} className="mr-1" />
                      Pendiente
                    </span>
                  </td>

                  {/* Acciones */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setSelectedSale(sale);
                          setShowConfirmModal(true);
                        }}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium"
                      >
                        Confirmar
                      </button>
                      <button
                        onClick={() => {
                          setSelectedSale(sale);
                          setShowCancelModal(true);
                        }}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium"
                      >
                        Cancelar
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal de Confirmación MEJORADO */}
      {showConfirmModal && selectedSale && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-green-600 text-white p-6 rounded-t-xl sticky top-0">
              <h2 className="text-2xl font-bold flex items-center">
                <CheckCircle className="mr-2" />
                Confirmar Venta
              </h2>
              <p className="text-sm text-green-100 mt-1">
                Cliente: {selectedSale.cliente.nombre}
              </p>
            </div>
            
            <div className="p-6 space-y-4">
              {/* Lista de productos EDITABLE */}
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-medium text-gray-700">Productos:</p>
                  <button
                    onClick={() => setShowAddProduct(!showAddProduct)}
                    className="flex items-center gap-1 text-xs bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 transition"
                  >
                    <PlusCircle size={14} />
                    Agregar producto
                  </button>
                </div>

                {/* Buscador de productos */}
                {showAddProduct && (
                  <div className="mb-3 relative">
                    <input
                      type="text"
                      placeholder="Buscar producto..."
                      value={searchProduct}
                      onChange={(e) => setSearchProduct(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    {searchProduct && filteredProducts.length > 0 && (
                      <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                        {filteredProducts.map(product => (
                          <button
                            key={product.id}
                            onClick={() => handleAddProduct(product)}
                            className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
                          >
                            <div className="font-medium">{product.nombre}</div>
                            <div className="text-xs text-gray-500">
                              S/. {product.precio.toFixed(2)} - Stock: {product.stock}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Items editables */}
                <div className="space-y-2">
                  {editedItems.map((item) => (
                    <div key={item.id} className="flex items-center justify-between bg-white p-3 rounded-lg border border-gray-200">
                      <div className="flex-1">
                        <div className="font-medium text-sm">{item.productoNombre}</div>
                        <div className="text-xs text-gray-500">S/. {item.precioUnit.toFixed(2)} c/u</div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        {/* Controles de cantidad */}
                        <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
                          <button
                            onClick={() => handleQuantityChange(item.id, -1)}
                            className="p-1 hover:bg-gray-200 rounded"
                          >
                            <Minus size={16} />
                          </button>
                          <span className="font-bold text-sm w-8 text-center">{item.cantidadEditada}</span>
                          <button
                            onClick={() => handleQuantityChange(item.id, 1)}
                            className="p-1 hover:bg-gray-200 rounded"
                          >
                            <Plus size={16} />
                          </button>
                        </div>
                        
                        {/* Subtotal */}
                        <div className="font-bold text-sm text-green-600 w-20 text-right">
                          S/. {item.subtotal.toFixed(2)}
                        </div>
                        
                        {/* Eliminar */}
                        <button
                          onClick={() => handleRemoveItem(item.id)}
                          className="p-1 text-red-600 hover:bg-red-50 rounded"
                          title="Eliminar producto"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-3 border-t border-gray-300">
                  <div className="flex justify-between items-center">
                    <p className="font-bold text-gray-700">Total:</p>
                    <p className="font-bold text-2xl text-green-600">S/. {calculateTotal().toFixed(2)}</p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notas (opcional)
                </label>
                <textarea
                  value={notas}
                  onChange={(e) => setNotas(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                  rows="3"
                  placeholder="Ej: Pago verificado por Yape"
                />
              </div>

              <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-3">
                <p className="text-sm text-yellow-800">
                  ⚠️ Al confirmar, el stock se reducirá automáticamente
                </p>
              </div>
            </div>

            <div className="bg-gray-50 px-6 py-4 rounded-b-xl flex justify-end gap-3 sticky bottom-0">
              <button
                onClick={() => {
                  setShowConfirmModal(false);
                  setSelectedSale(null);
                  setNotas('');
                  setEditedItems([]);
                }}
                className="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition"
                disabled={processing}
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirm}
                disabled={processing}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
              >
                {processing ? 'Procesando...' : 'Confirmar Venta'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Cancelación (sin cambios) */}
      {showCancelModal && selectedSale && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
            <div className="bg-red-600 text-white p-6 rounded-t-xl">
              <h2 className="text-2xl font-bold flex items-center">
                <XCircle className="mr-2" />
                Cancelar Venta
              </h2>
            </div>
            
            <div className="p-6 space-y-4">
              <p className="text-gray-700">
                ¿Cancelar venta de <span className="font-bold">{selectedSale.cliente.nombre}</span>?
              </p>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Motivo de cancelación
                </label>
                <textarea
                  value={notas}
                  onChange={(e) => setNotas(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                  rows="3"
                  placeholder="Ej: Cliente no realizó el pago"
                  required
                />
              </div>
            </div>

            <div className="bg-gray-50 px-6 py-4 rounded-b-xl flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowCancelModal(false);
                  setSelectedSale(null);
                  setNotas('');
                }}
                className="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition"
                disabled={processing}
              >
                Volver
              </button>
              <button
                onClick={handleCancel}
                disabled={processing || !notas.trim()}
                className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
              >
                {processing ? 'Procesando...' : 'Cancelar Venta'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}