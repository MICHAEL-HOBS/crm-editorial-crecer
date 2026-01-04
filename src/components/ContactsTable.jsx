// src/components/ContactsTable.jsx
import { useState } from 'react';
import { Phone, MessageCircle, Calendar, Search } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';

export default function ContactsTable({ contacts, onSelectContact }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTag, setFilterTag] = useState('todos');

  // Filtrar contactos
  const contactosFiltrados = contacts.filter(contact => {
    const matchSearch = 
      contact.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.telefono.includes(searchTerm);
    
    // Normalizar tipos para comparación
    const tipoNormalizado = (contact.tipo || 'regular').toLowerCase();
    const filterNormalizado = filterTag.toLowerCase();
    
    const matchTag = filterTag === 'todos' || tipoNormalizado === filterNormalizado;
    
    return matchSearch && matchTag;
  });

  // Calcular conteos por tipo
  const nuevos = contacts.filter(c => c.tipo === 'nuevo').length;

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
              placeholder="Buscar por nombre o teléfono..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Filtro por tipo */}
          <div className="flex gap-2">
            <button
              onClick={() => setFilterTag('todos')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                filterTag === 'todos'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Todos ({contacts.length})
            </button>
            <button
              onClick={() => setFilterTag('nuevo')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                filterTag === 'nuevo'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Nuevos ({nuevos})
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
                Cliente
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Teléfono
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Conversaciones
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Último contacto
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {contactosFiltrados.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                  No se encontraron contactos
                </td>
              </tr>
            ) : (
              contactosFiltrados.map((contact) => (
                <tr 
                  key={contact.id}
                  className="hover:bg-gray-50 transition cursor-pointer"
                  onClick={() => onSelectContact(contact)}
                >
                  {/* Cliente */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                        {contact.nombre.charAt(0).toUpperCase()}
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {contact.nombre}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Teléfono */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-600">
                      <Phone size={16} className="mr-2" />
                      {contact.telefono}
                    </div>
                  </td>

                  {/* Conversaciones */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-600">
                      <MessageCircle size={16} className="mr-2" />
                      {contact.totalMensajes || 0} mensajes
                    </div>
                  </td>

                  {/* Último contacto */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar size={16} className="mr-2" />
                      {contact.ultimoContacto 
                        ? formatDistanceToNow(new Date(contact.ultimoContacto), { addSuffix: true, locale: es })
                        : 'Nunca'
                      }
                    </div>
                  </td>

                  {/* Acciones */}
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectContact(contact);
                      }}
                      className="text-blue-600 hover:text-blue-900 transition"
                    >
                      Ver detalles
                    </button>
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
          Mostrando <span className="font-semibold">{contactosFiltrados.length}</span> de{' '}
          <span className="font-semibold">{contacts.length}</span> contactos
        </p>
      </div>
    </div>
  );
}