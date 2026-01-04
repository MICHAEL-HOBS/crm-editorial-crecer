import React, { useState, useEffect } from 'react';
import { X, Zap, CheckCircle, XCircle, Download } from 'lucide-react';
import { api } from '../services/api';
import * as XLSX from 'xlsx';

export default function ResolucionAutomaticaModal({ isOpen, onClose }) {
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
      const result = await api.getResolucionAutomaticaMetrics();
      setData(result);
    } catch (error) {
      console.error('Error al cargar resolución automática:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const formatearFecha = (fechaISO) => {
    const [year, month, day] = fechaISO.split('-');
    const fecha = new Date(year, month - 1, day);
    
    return fecha.toLocaleDateString('es-PE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const descargarExcel = () => {
    if (!data || !data.resolucionesPorFecha || data.resolucionesPorFecha.length === 0) {
      alert('No hay datos para descargar');
      return;
    }

    const datosExcel = data.resolucionesPorFecha.map((grupo, index) => ({
      '#': index + 1,
      'Fecha': formatearFecha(grupo.fecha),
      'Total Conversaciones': grupo.totalConversaciones,
      'Automáticas': grupo.automaticas,
      'No Automáticas': grupo.noAutomaticas,
      '% Automatización': `${grupo.porcentajeAutomatizacion}%`
    }));

    const worksheet = XLSX.utils.json_to_sheet(datosExcel);
    
    const columnWidths = [
      { wch: 5 },   // #
      { wch: 15 },  // Fecha
      { wch: 20 },  // Total Conversaciones
      { wch: 15 },  // Automáticas
      { wch: 18 },  // No Automáticas
      { wch: 18 }   // % Automatización
    ];
    worksheet['!cols'] = columnWidths;

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Resolución Automática');

    const fechaActual = new Date().toLocaleDateString('es-PE').replace(/\//g, '-');
    const nombreArchivo = `Resolucion_Automatica_${fechaActual}.xlsx`;

    XLSX.writeFile(workbook, nombreArchivo);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-6xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-orange-100 rounded-lg">
              <Zap size={24} className="text-orange-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                Tasa de Resolución Automática
              </h2>
              <p className="text-gray-600 text-sm">
                Conversaciones resueltas completamente por el bot (2+ respuestas)
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {data && data.resolucionesPorFecha && data.resolucionesPorFecha.length > 0 && (
              <button
                onClick={descargarExcel}
                className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition font-medium shadow-sm"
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
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Cargando datos...</p>
              </div>
            </div>
          ) : data ? (
            <div className="space-y-6">
              {/* Resumen */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                  <div className="text-orange-600 text-sm font-medium mb-1">
                    % Automatización
                  </div>
                  <div className="text-3xl font-bold text-orange-900">
                    {data.porcentajeAutomatizacion}
                  </div>
                </div>

                <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                  <div className="text-green-600 text-sm font-medium mb-1">
                    Automáticas
                  </div>
                  <div className="text-3xl font-bold text-green-900">
                    {data.automaticas}
                  </div>
                </div>

                <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                  <div className="text-red-600 text-sm font-medium mb-1">
                    No Automáticas
                  </div>
                  <div className="text-3xl font-bold text-red-900">
                    {data.noAutomaticas}
                  </div>
                </div>

                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <div className="text-blue-600 text-sm font-medium mb-1">
                    Total Conversaciones
                  </div>
                  <div className="text-3xl font-bold text-blue-900">
                    {data.totalConversaciones}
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
                          Total
                        </th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Automáticas
                        </th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                          No Automáticas
                        </th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                          % Automatización
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {data.resolucionesPorFecha && data.resolucionesPorFecha.length > 0 ? (
                        data.resolucionesPorFecha.map((grupo, index) => (
                          <tr key={grupo.fecha} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {index + 1}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                              {formatearFecha(grupo.fecha)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-center">
                              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-blue-100 text-blue-800">
                                {grupo.totalConversaciones}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-center">
                              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                                <CheckCircle size={16} className="mr-1" />
                                {grupo.automaticas}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-center">
                              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                                <XCircle size={16} className="mr-1" />
                                {grupo.noAutomaticas}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-center">
                              <span className={`text-lg font-bold ${
                                parseFloat(grupo.porcentajeAutomatizacion) >= 80 
                                  ? 'text-green-600' 
                                  : parseFloat(grupo.porcentajeAutomatizacion) >= 60
                                  ? 'text-yellow-600'
                                  : 'text-red-600'
                              }`}>
                                {grupo.porcentajeAutomatizacion}%
                              </span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                            No hay datos disponibles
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