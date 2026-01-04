// src/components/ProductEditModal.jsx
import { useState } from 'react';
import { X, Package, Plus, Minus, DollarSign, History, Power } from 'lucide-react';

export default function ProductEditModal({ product, onClose, onSave, mode }) {
  const [stockChange, setStockChange] = useState(0);
  const [newPrice, setNewPrice] = useState(product.precio);
  const [saving, setSaving] = useState(false);

  const nuevoStock = product.stock + stockChange;

  const handleSave = async () => {
    if (mode === 'stock' && nuevoStock < 0) {
      alert('El stock no puede ser negativo');
      return;
    }

    try {
      setSaving(true);
      
      if (mode === 'stock') {
        await onSave({ stock: nuevoStock });
      } else if (mode === 'price') {
        if (newPrice <= 0) {
          alert('El precio debe ser mayor a 0');
          return;
        }
        await onSave({ precio: newPrice });
      }
      
      onClose();
    } catch (error) {
      console.error('Error al guardar:', error);
      alert('Error al actualizar el producto');
      setSaving(false);
    }
  };

  if (mode === 'stock') {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
          {/* Header */}
          <div className="bg-gradient-to-r from-green-600 to-blue-600 text-white p-6 rounded-t-xl">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-2xl font-bold">Editar Stock</h2>
              <button
                onClick={onClose}
                className="text-white hover:text-gray-200 transition"
              >
                <X size={24} />
              </button>
            </div>
            <p className="text-green-100 text-sm">{product.nombre}</p>
          </div>

          {/* Body */}
          <div className="p-6 space-y-6">
            {/* Stock actual */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Stock actual</p>
                  <p className="text-3xl font-bold text-gray-900">{product.stock}</p>
                </div>
                <Package size={40} className="text-gray-400" />
              </div>
            </div>

            {/* Controles de cambio */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Ajustar stock
              </label>
              
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setStockChange(prev => prev - 10)}
                  className="p-3 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition"
                >
                  <Minus size={20} />
                </button>
                
                <input
                  type="number"
                  value={stockChange}
                  onChange={(e) => setStockChange(parseInt(e.target.value) || 0)}
                  className="flex-1 text-center text-2xl font-bold border-2 border-gray-300 rounded-lg py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                
                <button
                  onClick={() => setStockChange(prev => prev + 10)}
                  className="p-3 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition"
                >
                  <Plus size={20} />
                </button>
              </div>

              <div className="flex justify-between mt-3 text-xs text-gray-500">
                <button
                  onClick={() => setStockChange(-50)}
                  className="hover:text-gray-700"
                >
                  -50
                </button>
                <button
                  onClick={() => setStockChange(-10)}
                  className="hover:text-gray-700"
                >
                  -10
                </button>
                <button
                  onClick={() => setStockChange(0)}
                  className="hover:text-gray-700"
                >
                  Reset
                </button>
                <button
                  onClick={() => setStockChange(10)}
                  className="hover:text-gray-700"
                >
                  +10
                </button>
                <button
                  onClick={() => setStockChange(50)}
                  className="hover:text-gray-700"
                >
                  +50
                </button>
                <button
                  onClick={() => setStockChange(100)}
                  className="hover:text-gray-700"
                >
                  +100
                </button>
              </div>
            </div>

            {/* Nuevo stock */}
            <div className={`rounded-lg p-4 border-2 ${
              nuevoStock < 0 
                ? 'bg-red-50 border-red-300' 
                : nuevoStock === product.stock
                ? 'bg-gray-50 border-gray-300'
                : 'bg-blue-50 border-blue-300'
            }`}>
              <p className="text-sm text-gray-600 mb-1">Nuevo stock</p>
              <div className="flex items-baseline gap-2">
                <p className={`text-4xl font-bold ${
                  nuevoStock < 0 
                    ? 'text-red-700' 
                    : nuevoStock === product.stock
                    ? 'text-gray-900'
                    : 'text-blue-700'
                }`}>
                  {nuevoStock}
                </p>
                {stockChange !== 0 && (
                  <span className={`text-lg font-medium ${
                    stockChange > 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    ({stockChange > 0 ? '+' : ''}{stockChange})
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-6 py-4 rounded-b-xl flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition"
              disabled={saving}
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              disabled={saving || nuevoStock < 0 || stockChange === 0}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
            >
              {saving ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'price') {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6 rounded-t-xl">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-2xl font-bold">Editar Precio</h2>
              <button
                onClick={onClose}
                className="text-white hover:text-gray-200 transition"
              >
                <X size={24} />
              </button>
            </div>
            <p className="text-purple-100 text-sm">{product.nombre}</p>
          </div>

          {/* Body */}
          <div className="p-6 space-y-6">
            {/* Precio actual */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Precio actual</p>
                  <p className="text-3xl font-bold text-gray-900">S/. {product.precio.toFixed(2)}</p>
                </div>
                <DollarSign size={40} className="text-gray-400" />
              </div>
            </div>

            {/* Nuevo precio */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nuevo precio
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 font-bold">
                  S/.
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={newPrice}
                  onChange={(e) => setNewPrice(parseFloat(e.target.value) || 0)}
                  className="w-full pl-12 pr-4 py-3 text-2xl font-bold border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>

            {/* Comparación */}
            {newPrice !== product.precio && (
              <div className={`rounded-lg p-4 ${
                newPrice > product.precio 
                  ? 'bg-green-50 border-2 border-green-300' 
                  : 'bg-red-50 border-2 border-red-300'
              }`}>
                <p className="text-sm text-gray-600 mb-1">Cambio</p>
                <p className={`text-2xl font-bold ${
                  newPrice > product.precio ? 'text-green-700' : 'text-red-700'
                }`}>
                  {newPrice > product.precio ? '+' : ''}
                  S/. {(newPrice - product.precio).toFixed(2)}
                  {' '}
                  ({((newPrice - product.precio) / product.precio * 100).toFixed(1)}%)
                </p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-6 py-4 rounded-b-xl flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition"
              disabled={saving}
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              disabled={saving || newPrice <= 0 || newPrice === product.precio}
              className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
            >
              {saving ? 'Guardando...' : 'Guardar precio'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}