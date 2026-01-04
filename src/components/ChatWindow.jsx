import { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Power, CheckCircle, Paperclip, X, Image as ImageIcon, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { api } from '../services/api';
import { socketService } from '../services/socket';

export default function ChatWindow({ conversation, onBotToggle }) {
  const [mensajes, setMensajes] = useState([]);
  const [nuevoMensaje, setNuevoMensaje] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [archivoSeleccionado, setArchivoSeleccionado] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  // Escuchar nuevos mensajes via WebSocket
  useEffect(() => {
    if (!conversation) return;

    const handleNuevoMensaje = (data) => {
      console.log('📩 Nuevo mensaje recibido via WebSocket:', data);
      
      if (data.conversacionId === conversation.id) {
        setMensajes(prev => {
          const existe = prev.some(m => 
            m.id === data.mensaje.id || 
            (m.contenido === data.mensaje.contenido && 
             Math.abs(new Date(m.timestamp) - new Date(data.mensaje.timestamp)) < 2000)
          );
          
          if (existe) {
            console.log('   ⚠️  Mensaje duplicado ignorado');
            return prev;
          }
          
          console.log('   ✅ Mensaje agregado al chat');
          return [...prev, data.mensaje];
        });
      }
    };

    socketService.on('nuevo_mensaje', handleNuevoMensaje);

    return () => {
      socketService.off('nuevo_mensaje', handleNuevoMensaje);
    };
  }, [conversation]);

  useEffect(() => {
    if (conversation) {
      cargarMensajes();
    }
  }, [conversation]);

  useEffect(() => {
    scrollToBottom();
  }, [mensajes]);

  // Limpiar preview cuando cambie el archivo
  useEffect(() => {
    if (archivoSeleccionado && archivoSeleccionado.type.startsWith('image/')) {
      const url = URL.createObjectURL(archivoSeleccionado);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setPreviewUrl(null);
    }
  }, [archivoSeleccionado]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const cargarMensajes = async () => {
    try {
      setCargando(true);
      const data = await api.getConversation(conversation.telefono);
      setMensajes(data.mensajes || []);
    } catch (error) {
      console.error('Error al cargar mensajes:', error);
    } finally {
      setCargando(false);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validar tipo de archivo
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
      if (!allowedTypes.includes(file.type)) {
        alert('Solo se permiten imágenes (JPG, PNG, WEBP) y archivos PDF');
        return;
      }
      
      // Validar tamaño (máx 10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert('El archivo no puede superar 10MB');
        return;
      }
      
      setArchivoSeleccionado(file);
    }
  };

  const cancelarArchivo = () => {
    setArchivoSeleccionado(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const enviarMensaje = async (e) => {
    e.preventDefault();
    
    if ((!nuevoMensaje.trim() && !archivoSeleccionado) || enviando) return;

    try {
      setEnviando(true);
      
      // Si hay archivo, enviarlo
      if (archivoSeleccionado) {
        const mensajeTemp = {
          id: Date.now(),
          contenido: nuevoMensaje || `📎 ${archivoSeleccionado.name}`,
          esDelBot: false,
          timestamp: new Date(),
          tipo: archivoSeleccionado.type.startsWith('image/') ? 'image' : 'document'
        };
        setMensajes(prev => [...prev, mensajeTemp]);
        
        await api.sendMediaMessage(conversation.telefono, archivoSeleccionado, nuevoMensaje);
        
        setArchivoSeleccionado(null);
        setPreviewUrl(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      } else {
        // Enviar solo texto
        const mensajeTemp = {
          id: Date.now(),
          contenido: nuevoMensaje,
          esDelBot: false,
          timestamp: new Date()
        };
        setMensajes(prev => [...prev, mensajeTemp]);
        
        await api.sendMessage(conversation.telefono, nuevoMensaje);
      }
      
      setNuevoMensaje('');
      
    } catch (error) {
      console.error('Error al enviar mensaje:', error);
      alert('Error al enviar mensaje');
      await cargarMensajes();
    } finally {
      setEnviando(false);
    }
  };

  const toggleBot = async () => {
    try {
      await api.toggleBot(conversation.telefono, !conversation.botActivo);
      onBotToggle();
    } catch (error) {
      console.error('Error al cambiar estado del bot:', error);
    }
  };

  if (!conversation) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <div className="text-center">
          <Bot size={64} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">Selecciona una conversación</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-lg">
              {conversation.nombre.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">{conversation.nombre}</h2>
              <p className="text-sm text-gray-500">{conversation.telefono}</p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={async () => {
                if (!confirm('¿Cerrar esta conversación y enviar mensaje de despedida al cliente?')) return;
                
                try {
                  // Cerrar conversación (siempre es consulta resuelta)
                  const result = await api.closeConversation(conversation.id, 'consulta_resuelta');
                  
                  // Enviar mensaje de despedida si lo devuelve
                  if (result.mensajeDespedida) {
                    await api.sendMessage(conversation.telefono, result.mensajeDespedida);
                    alert('✅ Conversación cerrada y mensaje de despedida enviado');
                  } else {
                    alert('✅ Conversación cerrada');
                  }
                  
                  if (onBotToggle) onBotToggle();
                  
                } catch (error) {
                  console.error('Error al cerrar conversación:', error);
                  alert('❌ Error al cerrar conversación');
                }
              }}
              className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition font-medium"
            >
              <CheckCircle size={20} />
              Cerrar Conversación
            </button>

            <button
              onClick={toggleBot}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                conversation.botActivo
                  ? 'bg-green-100 text-green-700 hover:bg-green-200'
                  : 'bg-orange-100 text-orange-700 hover:bg-orange-200'
              }`}
            >
              <Power size={18} />
              <span>{conversation.botActivo ? 'Bot Activo' : 'Bot Inactivo'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mensajes */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
        {cargando ? (
          <div className="flex justify-center items-center h-full">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : mensajes.length === 0 ? (
          <div className="flex justify-center items-center h-full text-gray-500">
            <p>No hay mensajes aún</p>
          </div>
        ) : (
          mensajes.map((mensaje) => {
            const esDelBot = mensaje.esDelBot;
            const esImagen = mensaje.tipo === 'image';
            const esDocumento = mensaje.tipo === 'document';
            
            return (
              <div key={mensaje.id} className={`flex ${esDelBot ? 'justify-start' : 'justify-end'}`}>
                <div className={`max-w-[70%] rounded-lg p-4 shadow-sm ${
                  esDelBot ? 'bg-white border border-gray-200' : 'bg-blue-600 text-white'
                }`}>
                  <div className="flex items-center space-x-2 mb-2">
                    {esDelBot ? <Bot size={16} className="text-blue-600" /> : <User size={16} className="text-white" />}
                    <span className={`text-xs font-medium ${esDelBot ? 'text-gray-600' : 'text-blue-100'}`}>
                      {esDelBot ? 'Bot' : 'Humano'}
                    </span>
                  </div>

                  {esImagen && mensaje.mediaData ? (
                    <div className="space-y-2">
                      <img 
                        src={`data:${mensaje.mimeType || 'image/jpeg'};base64,${mensaje.mediaData}`}
                        alt="Imagen enviada"
                        className="max-w-full rounded-lg shadow-md cursor-pointer hover:opacity-90 transition"
                        onClick={() => {
                          const win = window.open();
                          win.document.write(`<img src="data:${mensaje.mimeType || 'image/jpeg'};base64,${mensaje.mediaData}" style="max-width:100%; background: #000;" />`);
                        }}
                        style={{ maxHeight: '400px', width: 'auto' }}
                      />
                      {mensaje.contenido && mensaje.contenido !== '📷 Imagen' && (
                        <p className={`text-sm whitespace-pre-wrap ${esDelBot ? 'text-gray-800' : 'text-white'}`}>
                          {mensaje.contenido}
                        </p>
                      )}
                    </div>
                  ) : esDocumento ? (
                    <div className="space-y-2">
                      <div className={`flex items-center gap-2 p-2 rounded ${esDelBot ? 'bg-gray-100' : 'bg-blue-500'}`}>
                        <FileText size={20} />
                        <span className="text-sm">{mensaje.contenido}</span>
                      </div>
                    </div>
                  ) : (
                    <p className={`text-sm whitespace-pre-wrap ${esDelBot ? 'text-gray-800' : 'text-white'}`}>
                      {mensaje.contenido}
                    </p>
                  )}

                  <p className={`text-xs mt-2 ${esDelBot ? 'text-gray-400' : 'text-blue-100'}`}>
                    {format(new Date(mensaje.timestamp), "HH:mm", { locale: es })}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      {!conversation.botActivo && (
        <div className="bg-white border-t border-gray-200 p-4">
          {/* Preview de archivo */}
          {archivoSeleccionado && (
            <div className="mb-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {previewUrl ? (
                    <img src={previewUrl} alt="Preview" className="w-16 h-16 object-cover rounded" />
                  ) : (
                    <div className="w-16 h-16 bg-gray-200 rounded flex items-center justify-center">
                      <FileText size={24} className="text-gray-500" />
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium text-gray-900">{archivoSeleccionado.name}</p>
                    <p className="text-xs text-gray-500">{(archivoSeleccionado.size / 1024).toFixed(1)} KB</p>
                  </div>
                </div>
                <button
                  onClick={cancelarArchivo}
                  className="text-gray-400 hover:text-red-600 transition"
                >
                  <X size={20} />
                </button>
              </div>
            </div>
          )}

          <form onSubmit={enviarMensaje} className="flex space-x-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept="image/jpeg,image/png,image/webp,application/pdf"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors"
              disabled={enviando}
              title="Adjuntar archivo"
            >
              <Paperclip size={20} />
            </button>
            <input
              type="text"
              value={nuevoMensaje}
              onChange={(e) => setNuevoMensaje(e.target.value)}
              placeholder={archivoSeleccionado ? "Agrega un comentario (opcional)" : "Escribe un mensaje..."}
              className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={enviando}
            />
            <button
              type="submit"
              disabled={enviando || (!nuevoMensaje.trim() && !archivoSeleccionado)}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
            >
              <Send size={18} />
              <span>{enviando ? 'Enviando...' : 'Enviar'}</span>
            </button>
          </form>
        </div>
      )}

      {conversation.botActivo && (
        <div className="bg-yellow-50 border-t border-yellow-200 p-4">
          <p className="text-sm text-yellow-800 text-center">
            🤖 El bot está activo. Desactívalo para responder manualmente.
          </p>
        </div>
      )}
    </div>
  );
}