import React from 'react';
import { Clock, MessageCircle, Target, Zap } from 'lucide-react';

export default function KPICards({ 
  metrics, 
  onTiempoRespuestaClick, 
  onVolumenAtencionesClick, 
  onPrecisionRespuestaClick,
  onResolucionAutomaticaClick 
}) {
  if (!metrics) {
    return (
      <div className="grid grid-cols-1 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 animate-pulse">
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  const tiempoRespuesta = metrics.kpis?.tiempoRespuesta || {};
  const volumenAtenciones = metrics.kpis?.volumenAtenciones || 0;
  const precisionRespuesta = metrics.kpis?.precisionRespuesta || { porcentaje: '0%', correctas: 0, total: 0 };
  const resolucionAutomatica = metrics.kpis?.tasaResolucionAutomatica || { porcentaje: '0%', resolucionesAutomaticas: 0, totalConversaciones: 0 };
  
  // Formatear tiempo
  const formatearTiempo = (segundos) => {
    if (!segundos || segundos === 0) return '0s';
    if (segundos < 60) return `${segundos}s`;
    if (segundos < 3600) return `${(segundos / 60).toFixed(1)} min`;
    return `${(segundos / 3600).toFixed(1)} h`;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {/* KPI 1: Tiempo de Respuesta Promedio */}
      <button
        onClick={onTiempoRespuestaClick}
        className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl shadow-lg p-6 border-2 border-blue-600 text-white hover:shadow-2xl hover:scale-[1.02] transition-all duration-200 text-left cursor-pointer group"
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm group-hover:bg-white/30 transition">
              <Clock size={24} className="text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-white/90">
                  Tiempo de Respuesta
                </h3>
                <span className="px-2 py-0.5 bg-yellow-400 text-yellow-900 text-xs font-bold rounded-full">
                  KPI
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <div className="text-4xl font-bold text-white mb-1">
              {formatearTiempo(tiempoRespuesta.promedioSegundos || 0)}
            </div>
            <div className="text-white/80 text-xs">
              {tiempoRespuesta.muestrasAnalizadas || 0} atenciones
            </div>
          </div>

          {tiempoRespuesta.mejoraPorcentaje && (
            <div className="bg-white/20 rounded-lg px-3 py-2 backdrop-blur-sm">
              <div className="text-white/80 text-xs">Mejora vs sin bot</div>
              <div className="text-xl font-bold text-white">
                {tiempoRespuesta.mejoraPorcentaje}
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 text-center text-white/60 text-xs group-hover:text-white/90 transition">
          👆 Click para ver detalle
        </div>
      </button>

      {/* KPI 2: Volumen de Atenciones */}
      <button
        onClick={onVolumenAtencionesClick}
        className="bg-gradient-to-br from-green-500 to-green-700 rounded-xl shadow-lg p-6 border-2 border-green-600 text-white hover:shadow-2xl hover:scale-[1.02] transition-all duration-200 text-left cursor-pointer group"
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm group-hover:bg-white/30 transition">
              <MessageCircle size={24} className="text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-white/90">
                  Volumen de Atenciones
                </h3>
                <span className="px-2 py-0.5 bg-yellow-400 text-yellow-900 text-xs font-bold rounded-full">
                  KPI
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <div className="text-4xl font-bold text-white mb-1">
              {volumenAtenciones}
            </div>
            <div className="text-white/80 text-xs">
              atenciones completadas
            </div>
          </div>

          <div className="bg-white/20 rounded-lg px-3 py-2 backdrop-blur-sm">
            <div className="text-white/80 text-xs">Automatización</div>
            <div className="text-xl font-bold text-white">
              100%
            </div>
          </div>
        </div>

        <div className="mt-4 text-center text-white/60 text-xs group-hover:text-white/90 transition">
          👆 Click para ver detalle
        </div>
      </button>

      {/* KPI 3: Precisión de Respuesta */}
      <button
        onClick={onPrecisionRespuestaClick}
        className="bg-gradient-to-br from-purple-500 to-purple-700 rounded-xl shadow-lg p-6 border-2 border-purple-600 text-white hover:shadow-2xl hover:scale-[1.02] transition-all duration-200 text-left cursor-pointer group"
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm group-hover:bg-white/30 transition">
              <Target size={24} className="text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-white/90">
                  Precisión de Respuesta
                </h3>
                <span className="px-2 py-0.5 bg-yellow-400 text-yellow-900 text-xs font-bold rounded-full">
                  KPI
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <div className="text-4xl font-bold text-white mb-1">
              {precisionRespuesta.porcentaje || '0%'}
            </div>
            <div className="text-white/80 text-xs">
              {precisionRespuesta.correctas || 0} de {precisionRespuesta.total || 0} calificadas
            </div>
          </div>

          <div className="bg-white/20 rounded-lg px-3 py-2 backdrop-blur-sm">
            <div className="text-white/80 text-xs">Calidad</div>
            <div className="text-xl font-bold text-white">
              {parseFloat(precisionRespuesta.porcentaje || 0) >= 80 ? 'Excelente' : 
               parseFloat(precisionRespuesta.porcentaje || 0) >= 60 ? 'Buena' : 'Regular'}
            </div>
          </div>
        </div>

        <div className="mt-4 text-center text-white/60 text-xs group-hover:text-white/90 transition">
          👆 Click para ver detalle
        </div>
      </button>

      {/* KPI 4: Tasa de Resolución Automática */}
      <button
        onClick={onResolucionAutomaticaClick}
        className="bg-gradient-to-br from-orange-500 to-orange-700 rounded-xl shadow-lg p-6 border-2 border-orange-600 text-white hover:shadow-2xl hover:scale-[1.02] transition-all duration-200 text-left cursor-pointer group"
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm group-hover:bg-white/30 transition">
              <Zap size={24} className="text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-white/90">
                  Resolución Automática
                </h3>
                <span className="px-2 py-0.5 bg-yellow-400 text-yellow-900 text-xs font-bold rounded-full">
                  KPI
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <div className="text-4xl font-bold text-white mb-1">
              {resolucionAutomatica.porcentaje || '0%'}
            </div>
            <div className="text-white/80 text-xs">
              {resolucionAutomatica.resolucionesAutomaticas || 0} de {resolucionAutomatica.totalConversaciones || 0} conversaciones
            </div>
          </div>

          <div className="bg-white/20 rounded-lg px-3 py-2 backdrop-blur-sm">
            <div className="text-white/80 text-xs">Automatización completa</div>
            <div className="text-xl font-bold text-white">
              2+ respuestas
            </div>
          </div>
        </div>

        <div className="mt-4 text-center text-white/60 text-xs group-hover:text-white/90 transition">
          👆 Click para ver detalle
        </div>
      </button>
    </div>
  );
}