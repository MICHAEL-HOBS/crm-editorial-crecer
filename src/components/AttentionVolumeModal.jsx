import React, { useState, useEffect } from 'react';
import { X, MessageCircle, Download, CheckCircle, Clock, ChevronDown, ChevronUp } from 'lucide-react';
import { api } from '../services/api';
import * as XLSX from 'xlsx';

export default function AttentionVolumeModal({ isOpen, onClose }) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [expandedDates, setExpandedDates] = useState(new Set()); // Para expandir/colapsar detalles

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  const loadData = async () => {
    setLoading(true);
    try {
      const result = await api.getAttentionVolumeDetails();
      setData(result);
    } catch (error) {
      console.error('Error al cargar volumen:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const formatearFecha = (fechaISO) => {
    // Crear fecha desde string YYYY-MM-DD (sin conversión UTC)
    const [year, month, day] = fechaISO.split('-');
    const fecha = new Date(year, month - 1, day);
    
    return fecha.toLocaleDateString('es-PE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const toggleExpand = (fecha) => {
    const newExpanded = new Set(expandedDates);
    if (newExpanded.has(fecha)) {
      newExpanded.delete(fecha);
    } else {
      newExpanded.add(fecha);
    }
    setExpandedDates(newExpanded);
  };

  const descargarExcel = () => {
    if (!data || !data.atencionesPorFecha || data.atencionesPorFecha.length === 0) {
      alert('No hay datos para descargar');
      return;
    }

    // Crear datos agrupados por fecha
    const datosExcel = data.atencionesPorFecha.map((grupo, index) => ({
      '#': index + 1,
      'Fecha': formatearFecha(grupo.fecha),
      'Total Atenciones': grupo.totalAtenciones,
      'Atendidas': grupo.atendidas,
      'Pendientes': grupo.pendientes,
      'Porcentaje Atención': `${((grupo.atendidas / grupo.totalAtenciones) * 100).toFixed(1)}%`
    }));

    const worksheet = XLSX.utils.json_to_sheet(datosExcel);
    
    const columnWidths = [
      { wch: 5 },   // #
      { wch: 15 },  // Fecha
      { wch: 18 },  // Total Atenciones
      { wch: 12 },  // Atendidas
      { wch: 12 },  // Pendientes
      { wch: 20 }   // Porcentaje
    ];
    worksheet['!cols'] = columnWidths;

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Volumen por Fecha');

    const fechaActual = new Date().toLocaleDateString('es-PE').replace(/\//g, '-');
    const nombreArchivo = `Volumen_Atenciones_${fechaActual}.xlsx`;

    XLSX.writeFile(workbook, nombreArchivo);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-6xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 rounded-lg">
              <MessageCircle size={24} className="text-green-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                Volumen de Atenciones Realizadas
              </h2>
              <p className="text-gray-600 text-sm">
                Registro completo de todas las atenciones del bot
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {data && data.atencionesPorFecha && data.atencionesPorFecha.length > 0 && (
              <button
                onClick={descargarExcel}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium shadow-sm"
              >
                <Download size={20} />
                Descargar Excel
              </button>
            )}
            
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
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Cargando datos...</p>
              </div>
            </div>
          ) : data ? (
            <div className="space-y-6">
              {/* Resumen */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                  <div className="text-green-600 text-sm font-medium mb-1">
                    Total Atenciones
                  </div>
                  <div className="text-3xl font-bold text-green-900">
                    {data.totalAtenciones}
                  </div>
                </div>

                <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                  <div className="text-yellow-600 text-sm font-medium mb-1">
                    Pendientes
                  </div>
                  <div className="text-3xl font-bold text-yellow-900">
                    {data.pendientes}
                  </div>
                </div>

                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <div className="text-blue-600 text-sm font-medium mb-1">
                    Total Solicitudes
                  </div>
                  <div className="text-3xl font-bold text-blue-900">
                    {data.totalSolicitudes}
                  </div>
                </div>

                <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                  <div className="text-purple-600 text-sm font-medium mb-1">
                    Tasa de Atención
                  </div>
                  <div className="text-3xl font-bold text-purple-900">
                    {data.tasaAtencion}
                  </div>
                </div>
              </div>

              {/* Tabla Agrupada por Fecha */}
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
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Total Atenciones
                        </th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Atendidas
                        </th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Pendientes
                        </th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                          % Atención
                        </th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Detalles
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {data.atencionesPorFecha && data.atencionesPorFecha.length > 0 ? (
                        data.atencionesPorFecha.map((grupo, index) => {
                          const porcentaje = ((grupo.atendidas / grupo.totalAtenciones) * 100).toFixed(1);
                          const isExpanded = expandedDates.has(grupo.fecha);
                          
                          return (
                            <React.Fragment key={grupo.fecha}>
                              {/* Fila principal */}
                              <tr className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {index + 1}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                                  {formatearFecha(grupo.fecha)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-center">
                                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-blue-100 text-blue-800">
                                    {grupo.totalAtenciones}
                                  </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-center">
                                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                                    <CheckCircle size={16} className="mr-1" />
                                    {grupo.atendidas}
                                  </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-center">
                                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
                                    <Clock size={16} className="mr-1" />
                                    {grupo.pendientes}
                                  </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-bold text-gray-900">
                                  {porcentaje}%
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-center">
                                  <button
                                    onClick={() => toggleExpand(grupo.fecha)}
                                    className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-lg transition text-sm font-medium text-gray-700"
                                  >
                                    {isExpanded ? (
                                      <>
                                        <ChevronUp size={16} />
                                        Ocultar
                                      </>
                                    ) : (
                                      <>
                                        <ChevronDown size={16} />
                                        Ver ({grupo.detalles?.length || 0})
                                      </>
                                    )}
                                  </button>
                                </td>
                              </tr>

                              {/* Fila expandible con detalles */}
                              {isExpanded && grupo.detalles && grupo.detalles.length > 0 && (
                                <tr>
                                  <td colSpan="7" className="px-6 py-4 bg-gray-50">
                                    <div className="space-y-2">
                                      <h4 className="text-sm font-semibold text-gray-700 mb-3">
                                        Detalle de atenciones del {formatearFecha(grupo.fecha)}:
                                      </h4>
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {grupo.detalles.map((detalle, idx) => (
                                          <div
                                            key={idx}
                                            className="bg-white border border-gray-200 rounded-lg p-3 text-sm"
                                          >
                                            <div className="flex items-center justify-between mb-2">
                                              <span className="font-medium text-gray-900">
                                                {detalle.cliente}
                                              </span>
                                              <span className="text-xs text-gray-500">
                                                {detalle.hora}
                                              </span>
                                            </div>
                                            <div className="text-gray-600 text-xs truncate">
                                              {detalle.mensaje}
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </React.Fragment>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                            No hay datos de atenciones disponibles
                          </td>
                        </tr>
                      )}
                    </tbody>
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