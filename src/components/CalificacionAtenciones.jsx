import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Clock, User, MessageSquare, ChevronDown, ChevronUp } from 'lucide-react';
import { api } from '../services/api';

export default function CalificacionAtenciones({ currentUser }) {
  const [atenciones, setAtenciones] = useState([]);
  const [todasAtenciones, setTodasAtenciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState('pendiente');
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    loadTodasAtenciones();
  }, []);

  useEffect(() => {
    loadAtenciones();
  }, [filtro]);

  const loadAtenciones = async () => {
    setLoading(true);
    try {
      const data = await api.getAllQualifications(filtro);
      setAtenciones(data);
    } catch (error) {
      console.error('Error al cargar atenciones:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadTodasAtenciones = async () => {
    try {
        const data = await api.getAllQualifications('todas');
        setTodasAtenciones(data);
    } catch (error) {
        console.error('Error al cargar todas las atenciones:', error);
    }
    };

  const handleCalificar = async (id, calificacion) => {
    if (!confirm(`¿Calificar esta atención como ${calificacion.toUpperCase()}?`)) return;

    try {
        await api.qualifyAttention(id, calificacion, currentUser.nombre);
        alert(`✅ Atención calificada como ${calificacion}`);
        
        // ✅ Cambiar automáticamente al filtro correspondiente
        setFiltro(calificacion);
        
        // ✅ Recargar datos
        await loadTodasAtenciones();
        await loadAtenciones();
    } catch (error) {
        console.error('Error al calificar:', error);
        alert('❌ Error al calificar atención');
    }
    };

  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleString('es-PE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  // ✅ Calcular contadores desde TODAS las atenciones, no solo las filtradas
  const pendientes = todasAtenciones.filter(a => !a.calificacion).length;
  const correctas = todasAtenciones.filter(a => a.calificacion === 'correcta').length;
  const incorrectas = todasAtenciones.filter(a => a.calificacion === 'incorrecta').length;

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Calificar Atenciones</h2>
        <p className="text-gray-600 mt-1">
          Evalúa la calidad de las respuestas del bot
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="text-yellow-600" size={20} />
            <span className="text-yellow-600 text-sm font-medium">Pendientes</span>
          </div>
          <div className="text-3xl font-bold text-yellow-900">{pendientes}</div>
        </div>

        <div className="bg-green-50 rounded-lg p-4 border border-green-200">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="text-green-600" size={20} />
            <span className="text-green-600 text-sm font-medium">Correctas</span>
          </div>
          <div className="text-3xl font-bold text-green-900">{correctas}</div>
        </div>

        <div className="bg-red-50 rounded-lg p-4 border border-red-200">
          <div className="flex items-center gap-2 mb-2">
            <XCircle className="text-red-600" size={20} />
            <span className="text-red-600 text-sm font-medium">Incorrectas</span>
          </div>
          <div className="text-3xl font-bold text-red-900">{incorrectas}</div>
        </div>

        <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
          <div className="flex items-center gap-2 mb-2">
            <MessageSquare className="text-blue-600" size={20} />
            <span className="text-blue-600 text-sm font-medium">Total</span>
          </div>
          <div className="text-3xl font-bold text-blue-900">{todasAtenciones.length}</div>
        </div>
      </div>

      <div className="mb-6 flex gap-2">
        <button
          onClick={() => setFiltro('pendiente')}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            filtro === 'pendiente'
              ? 'bg-yellow-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Pendientes ({pendientes})
        </button>
        <button
          onClick={() => setFiltro('correcta')}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            filtro === 'correcta'
              ? 'bg-green-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Correctas ({correctas})
        </button>
        <button
          onClick={() => setFiltro('incorrecta')}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            filtro === 'incorrecta'
              ? 'bg-red-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Incorrectas ({incorrectas})
        </button>
        <button
          onClick={() => setFiltro('todas')}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            filtro === 'todas'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Todas
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : atenciones.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <p className="text-gray-600">No hay atenciones {filtro === 'todas' ? '' : filtro}s</p>
        </div>
      ) : (
        <div className="space-y-4">
          {atenciones.map((atencion) => (
            <div
              key={atencion.id}
              className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <User size={20} className="text-gray-600" />
                    <span className="font-semibold text-gray-900">
                      {atencion.cliente.nombre}
                    </span>
                    <span className="text-sm text-gray-500">
                      {formatearFecha(atencion.fechaAtencion)}
                    </span>
                    {atencion.calificacion && (
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          atencion.calificacion === 'correcta'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {atencion.calificacion === 'correcta' ? '✓ Correcta' : '✗ Incorrecta'}
                      </span>
                    )}
                  </div>

                  {atencion.calificadoPor && (
                    <p className="text-sm text-gray-600 mb-2">
                      Calificado por: {atencion.calificadoPor} - {formatearFecha(atencion.fechaCalificacion)}
                    </p>
                  )}

                  <button
                    onClick={() => toggleExpand(atencion.id)}
                    className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
                  >
                    {expandedId === atencion.id ? (
                      <>
                        <ChevronUp size={16} />
                        Ocultar conversación
                      </>
                    ) : (
                      <>
                        <ChevronDown size={16} />
                        Ver conversación
                      </>
                    )}
                  </button>

                  {expandedId === atencion.id && atencion.conversacion?.mensajes && (
                    <div className="mt-4 bg-gray-50 rounded-lg p-4 max-h-64 overflow-y-auto">
                      <h4 className="text-sm font-semibold text-gray-700 mb-2">
                        Últimos mensajes:
                      </h4>
                      <div className="space-y-2">
                        {atencion.conversacion.mensajes.map((msg, idx) => (
                          <div
                            key={idx}
                            className={`text-sm ${
                              msg.esDelBot ? 'text-blue-700' : 'text-gray-700'
                            }`}
                          >
                            <span className="font-medium">
                              {msg.esDelBot ? '🤖 Bot:' : '👤 Cliente:'}
                            </span>{' '}
                            {msg.contenido}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {!atencion.calificacion && (
                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => handleCalificar(atencion.id, 'correcta')}
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium"
                    >
                      <CheckCircle size={20} />
                      Correcto
                    </button>
                    <button
                      onClick={() => handleCalificar(atencion.id, 'incorrecta')}
                      className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium"
                    >
                      <XCircle size={20} />
                      Incorrecto
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}