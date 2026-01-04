// src/components/ResponseTimeChart.jsx
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';

export default function ResponseTimeChart({ tiempoPromedioSegundos }) {
  const tiempoAntesSegundos = 28800; // 8 horas
  
  const data = [
    {
      nombre: 'Sin Chatbot',
      tiempo: tiempoAntesSegundos / 3600, // Convertir a horas
      label: '8 horas'
    },
    {
      nombre: 'Con Chatbot',
      tiempo: tiempoPromedioSegundos / 3600, // Convertir a horas
      label: tiempoPromedioSegundos < 60 
        ? `${tiempoPromedioSegundos}s` 
        : `${Math.round(tiempoPromedioSegundos / 60)}m`
    }
  ];

  const mejora = ((tiempoAntesSegundos - tiempoPromedioSegundos) / tiempoAntesSegundos * 100).toFixed(1);

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-xl font-bold text-gray-800 mb-4">
        Comparación de Tiempo de Respuesta
      </h3>
      
      <div className="mb-6 bg-green-50 border-2 border-green-300 rounded-lg p-4">
        <p className="text-center">
          <span className="text-4xl font-bold text-green-600">{mejora}%</span>
          <span className="text-lg text-gray-700 ml-2">de reducción en tiempo de respuesta</span>
        </p>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="nombre" />
          <YAxis label={{ value: 'Horas', angle: -90, position: 'insideLeft' }} />
          <Tooltip 
            formatter={(value, name) => {
              const item = data.find(d => d.tiempo === value);
              return [item.label, 'Tiempo'];
            }}
          />
          <Legend />
          <Bar dataKey="tiempo" name="Tiempo de Respuesta">
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={index === 0 ? '#EF4444' : '#10B981'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      <div className="grid grid-cols-2 gap-4 mt-6">
        <div className="bg-red-50 rounded-lg p-4 border-2 border-red-200">
          <p className="text-sm text-gray-600 mb-1">Antes del chatbot</p>
          <p className="text-3xl font-bold text-red-600">8 horas</p>
          <p className="text-xs text-gray-500 mt-1">Tiempo promedio de respuesta manual</p>
        </div>
        
        <div className="bg-green-50 rounded-lg p-4 border-2 border-green-200">
          <p className="text-sm text-gray-600 mb-1">Con el chatbot</p>
          <p className="text-3xl font-bold text-green-600">
            {data[1].label}
          </p>
          <p className="text-xs text-gray-500 mt-1">Respuesta automática instantánea</p>
        </div>
      </div>
    </div>
  );
}