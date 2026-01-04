import React, { useState, useEffect } from 'react';
import { X, Clock, Download } from 'lucide-react';
import { api } from '../services/api';
import * as XLSX from 'xlsx';

export default function ResponseTimeDetailModal({ isOpen, onClose }) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  const loadData = async () => {
    setLoading(true);
    try {
      const result = await api.getResponseTimeDetails();
      setData(result);
    } catch (error) {
      console.error('Error al cargar detalle:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const formatearTiempo = (segundos) => {
    if (segundos < 60) return `${segundos}s`;
    if (segundos < 3600) return `${(segundos / 60).toFixed(1)} min`;
    return `${(segundos / 3600).toFixed(2)} h`;
  };

  const formatearFecha = (timestamp) => {
    const fecha = new Date(timestamp);
    return fecha.toLocaleDateString('es-PE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatearHora = (timestamp) => {
    const fecha = new Date(timestamp);
    return fecha.toLocaleTimeString('es-PE', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  };

  const descargarExcel = () => {
    if (!data || !data.atenciones || data.atenciones.length === 0) {
        alert('No hay datos para descargar');
        return;
    }

    // Preparar datos para Excel
    const datosExcel = data.atenciones.map((atencion, index) => ({
        '#': index + 1,
        'Fecha': formatearFecha(atencion.fechaAtencion),
        'Cliente': atencion.clienteNombre,
        'Teléfono': atencion.clienteTelefono,
        'Hora Llegada Mensaje': formatearHora(atencion.horaLlegadaMensaje),
        'Hora Respuesta Bot': formatearHora(atencion.horaRespuestaBot),
        'Tiempo de Respuesta (segundos)': atencion.tiempoRespuestaSegundos,
        'Tiempo de Respuesta': formatearTiempo(atencion.tiempoRespuestaSegundos)
    }));

    // Agregar fila de resumen al final
    datosExcel.push({
        '#': '',
        'Fecha': '',
        'Cliente': '',
        'Teléfono': '',
        'Hora Llegada Mensaje': '',
        'Hora Respuesta Bot': 'PROMEDIO TOTAL:',
        'Tiempo de Respuesta (segundos)': data.promedioSegundos,
        'Tiempo de Respuesta': formatearTiempo(data.promedioSegundos)
    });

    // Crear libro de Excel
    const worksheet = XLSX.utils.json_to_sheet(datosExcel);
    
    // Ajustar ancho de columnas
    const columnWidths = [
        { wch: 5 },   // #
        { wch: 12 },  // Fecha
        { wch: 25 },  // Cliente
        { wch: 15 },  // Teléfono
        { wch: 20 },  // Hora Llegada
        { wch: 20 },  // Hora Respuesta
        { wch: 25 },  // Tiempo (segundos)
        { wch: 20 }   // Tiempo (formato)
    ];
    worksheet['!cols'] = columnWidths;

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Tiempos de Respuesta');

    // Generar nombre de archivo con fecha actual
    const fechaActual = new Date().toLocaleDateString('es-PE').replace(/\//g, '-');
    const nombreArchivo = `Tiempos_Respuesta_${fechaActual}.xlsx`;

    // Descargar archivo
    XLSX.writeFile(workbook, nombreArchivo);
    };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-7xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-100 rounded-lg">
                <Clock size={24} className="text-blue-600" />
                </div>
                <div>
                <h2 className="text-2xl font-bold text-gray-800">
                    Detalle de Tiempos de Respuesta
                </h2>
                <p className="text-gray-600 text-sm">
                    Análisis completo de todas las atenciones del bot
                </p>
                </div>
            </div>
            
            {/* ✅ BOTONES */}
            <div className="flex items-center gap-3">
                {/* Botón Descargar Excel */}
                {data && data.atenciones && data.atenciones.length > 0 && (
                <button
                    onClick={descargarExcel}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium shadow-sm"
                >
                    <Download size={20} />
                    Descargar Excel
                </button>
                )}
                
                {/* Botón Cerrar */}
                <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
                >
                <X size={24} className="text-gray-600" />
                </button>
            </div>
            </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Cargando datos...</p>
              </div>
            </div>
          ) : data ? (
            <div className="space-y-6">
              {/* Resumen */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <div className="text-blue-600 text-sm font-medium mb-1">
                    Total de Atenciones
                  </div>
                  <div className="text-3xl font-bold text-blue-900">
                    {data.totalAtenciones}
                  </div>
                </div>

                <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                  <div className="text-green-600 text-sm font-medium mb-1">
                    Tiempo Promedio
                  </div>
                  <div className="text-3xl font-bold text-green-900">
                    {formatearTiempo(data.promedioSegundos)}
                  </div>
                </div>

                <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                  <div className="text-purple-600 text-sm font-medium mb-1">
                    Tiempo Total Acumulado
                  </div>
                  <div className="text-3xl font-bold text-purple-900">
                    {formatearTiempo(data.totalTiempoSegundos)}
                  </div>
                </div>
              </div>

              {/* Tabla */}
              <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          #
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Fecha
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Cliente
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Hora Llegada
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Hora Respuesta
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Tiempo de Respuesta
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {data.atenciones.map((atencion, index) => (
                        <tr key={atencion.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {index + 1}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {formatearFecha(atencion.fechaAtencion)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {atencion.clienteNombre}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {formatearHora(atencion.horaLlegadaMensaje)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {formatearHora(atencion.horaRespuestaBot)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                              atencion.tiempoRespuestaSegundos < 5 
                                ? 'bg-green-100 text-green-800'
                                : atencion.tiempoRespuestaSegundos < 30
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {formatearTiempo(atencion.tiempoRespuestaSegundos)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-50 font-bold">
                      <tr>
                        <td colSpan="5" className="px-6 py-4 text-right text-sm text-gray-700">
                          PROMEDIO TOTAL:
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-blue-100 text-blue-800">
                            {formatearTiempo(data.promedioSegundos)}
                          </span>
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-600 py-12">
              No hay datos disponibles
            </div>
          )}
        </div>
      </div>
    </div>
  );
}