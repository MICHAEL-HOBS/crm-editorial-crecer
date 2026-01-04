// src/components/ConversationList.jsx
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { Bot, User, ShoppingCart } from 'lucide-react';

export default function ConversationList({ 
  conversations, 
  selectedConversation, 
  onSelectConversation,
  unreadConversations = [] 
}) {
  if (!conversations || conversations.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        <p>No hay conversaciones</p>
      </div>
    );
  }

  return (
    <div className="overflow-y-auto h-full">
      {conversations.map((conv) => {
        const isSelected = selectedConversation?.id === conv.id;
        const ultimoMensaje = conv.ultimoMensaje || 'Sin mensajes';
        const timestamp = conv.timestamp ? new Date(conv.timestamp) : new Date();
        
        return (
          <button
            key={conv.id}
            onClick={() => onSelectConversation(conv)}
            className={`
                w-full p-4 border-b border-gray-200 hover:bg-gray-50 
                transition-colors text-left relative
                ${isSelected ? 'bg-blue-50 border-l-4 border-l-blue-600' : ''}
                ${conv.ventaPendiente && !isSelected 
                  ? 'bg-orange-100 hover:bg-orange-200 animate-pulse border-l-4 border-l-orange-500' 
                  : ''
                }
            `}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                  {conv.nombre.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                    {conv.nombre}
                    {conv.ventaPendiente && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-orange-500 text-white">
                        💰
                      </span>
                    )}
                  </h3>
                  <p className="text-xs text-gray-500">{conv.telefono}</p>
                </div>
              </div>
              
              {/* Estado del bot */}
              <div className={`
                flex items-center space-x-1 px-2 py-1 rounded-full text-xs
                ${conv.estado === 'cerrada' 
                  ? 'bg-gray-100 text-gray-600' 
                  : conv.botActivo 
                  ? 'bg-green-100 text-green-700' 
                  : 'bg-orange-100 text-orange-700'
                }
              `}>
                {conv.estado === 'cerrada' 
                  ? <span className="w-2 h-2 bg-gray-500 rounded-full"></span>
                  : conv.botActivo 
                  ? <Bot size={12} /> 
                  : <User size={12} />
                }
                <span>
                  {conv.estado === 'cerrada' 
                    ? 'Cerrada' 
                    : conv.botActivo 
                    ? 'Bot' 
                    : 'Humano'
                  }
                </span>
              </div>
            </div>

            {/* Último mensaje */}
            <p className="text-sm text-gray-600 truncate mb-1">
              {ultimoMensaje}
            </p>

            {/* Timestamp */}
            <p className="text-xs text-gray-400">
              {formatDistanceToNow(timestamp, { addSuffix: true, locale: es })}
            </p>
          </button>
        );
      })}
    </div>
  );
}