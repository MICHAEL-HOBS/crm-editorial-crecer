// src/components/ContactDetail.jsx
import { X, User, Phone, Calendar, MessageCircle, ShoppingBag, Tag } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function ContactDetail({ contact, onClose }) {
  if (!contact) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-t-xl">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold">Detalles del Cliente</h2>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 transition"
            >
              <X size={24} />
            </button>
          </div>

          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-blue-600 font-bold text-3xl">
              {contact.nombre.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="text-2xl font-bold">{contact.nombre}</h3>
              <p className="text-blue-100 flex items-center mt-1">
                <Phone size={16} className="mr-2" />
                {contact.telefono}
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Estadísticas */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-blue-50 rounded-lg p-4 text-center">
              <MessageCircle className="mx-auto mb-2 text-blue-600" size={24} />
              <p className="text-2xl font-bold text-gray-900">{contact.totalMensajes || 0}</p>
              <p className="text-sm text-gray-600">Mensajes</p>
            </div>

            <div className="bg-green-50 rounded-lg p-4 text-center">
              <ShoppingBag className="mx-auto mb-2 text-green-600" size={24} />
              <p className="text-2xl font-bold text-gray-900">{contact.totalCompras || 0}</p>
              <p className="text-sm text-gray-600">Compras</p>
            </div>

            <div className="bg-purple-50 rounded-lg p-4 text-center">
              <Calendar className="mx-auto mb-2 text-purple-600" size={24} />
              <p className="text-sm font-bold text-gray-900">
                {contact.createdAt 
                  ? format(new Date(contact.createdAt), 'dd MMM yyyy', { locale: es })
                  : 'N/A'
                }
              </p>
              <p className="text-sm text-gray-600">Cliente desde</p>
            </div>
          </div>

          {/* Información adicional */}
          <div className="border-t pt-4">
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
              <Tag className="mr-2" size={18} />
              Clasificación
            </h4>
            <div className="flex gap-2">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                contact.tipo === 'frecuente' ? 'bg-green-100 text-green-700' :
                contact.tipo === 'nuevo' ? 'bg-blue-100 text-blue-700' :
                contact.tipo === 'vip' ? 'bg-purple-100 text-purple-700' :
                'bg-gray-100 text-gray-700'
              }`}>
                {contact.tipo || 'Regular'}
              </span>
            </div>
          </div>

          {/* Último mensaje */}
          {contact.ultimoMensaje && (
            <div className="border-t pt-4">
              <h4 className="font-semibold text-gray-900 mb-2">Último mensaje</h4>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-700 mb-2">{contact.ultimoMensaje}</p>
                <p className="text-xs text-gray-500">
                  {contact.ultimoContacto 
                    ? format(new Date(contact.ultimoContacto), "dd MMM yyyy 'a las' HH:mm", { locale: es })
                    : 'Sin fecha'
                  }
                </p>
              </div>
            </div>
          )}

          {/* Notas (futuro) */}
          <div className="border-t pt-4">
            <h4 className="font-semibold text-gray-900 mb-2">Notas internas</h4>
            <textarea
              className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows="3"
              placeholder="Agregar notas sobre este cliente... (próximamente)"
              disabled
            />
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 rounded-b-xl flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition"
          >
            Cerrar
          </button>
          <button
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            onClick={() => alert('Función en desarrollo')}
          >
            Ir a conversación
          </button>
        </div>
      </div>
    </div>
  );
}