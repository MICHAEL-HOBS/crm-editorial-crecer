// src/components/AlertNotification.jsx
import { useEffect, useState, useRef } from 'react';
import { X, Bell, ShoppingCart } from 'lucide-react';

export default function AlertNotification({ alert, onClose }) {
  const [visible, setVisible] = useState(false);
  const timerRef = useRef(null);
  const audioRef = useRef(null);

  useEffect(() => {
    if (alert) {
      console.log('🔔 Mostrando alerta:', alert);
      setVisible(true);
      
      // Reproducir sonido - usar audio más confiable
      if (!audioRef.current) {
        audioRef.current = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZSR4NVqzn77BdGQg+ltrywnMoBSl+zPLaizsIGGS57OihUBELTKXh8bllHAU2kNXzzn0pBSh5yPDjlUQNEmC26+mlUxELTKTi8bllHAU2kNXzzn0pBSh5yPDjlUQNEmC26+mlUxELTKTi8bllHAU2kNXzzn0pBSh5yPDjlUQNEmC26+mlUxELTKTi8bllHAU2kNXzzn0pBSh5yPDjlUQNEmC26+mlUxELTKTi8bllHAU2kNXzzn0pBSh5yPDjlUQNEmC26+mlUxELTKTi8bllHAU2kNXzzn0pBSh5yPDjlUQNEmC26+mlUxELTKTi8bllHAU2kNXzzn0pBSh5yPDjlUQNEmC26+mlUxELTKTi8bllHAU2kNXzzn0pBSh5yPDjlUQNEmC26+mlUxELTKTi8bllHAU2kNXzzn0pBSh5yPDjlUQNEmC26+mlUxELTKTi8bllHAU2kNXzzn0pBSh5yPDjlUQNEmC26+mlUxELTKTi8bllHAU2kNXzzn0pBSh5yPDjlUQNEmC26+mlUxELTKTi8bllHAU2kNXzzn0pBSh5yPDjlUQNEmC26+mlUxELTKTi8bllHAU2kNXzzn0pBSh5yPDjlUQNEmC26+mlUxELTKTi8bllHAU2kNXzzn0pBSh5yPDjlUQNEmC26+mlUxELTKTi8bllHAU2kNXzzn0pBSh5yPDjlUQNEmC26+mlUxELTKTi8bllHAU2kNXzzn0pBSh5yPDjlUQNEmC26+mlUxELTKTi8bllHAU2kNXzzn0pBSh5yPDjlUQNEmC26+mlUxELTKTi8bllHAU2kNXzzn0pBSh5yPDjlUQNEmC26+mlUxELTKTi8bllHAU2kNXzzn0pBSh5yPDjlUQNEmC26+mlUxELTKTi8bllHAU2kNXzzn0pBSh5yPDjlUQNEmC26+mlUxELTKTi8bllHAU2kNXzzn0pBSh5yPDjlUQNEmC26+mlUxELTKTi8bllHAU2kNXzzn0pBSh5yPDjlUQNEmC26+mlUxELTKTi8bllHAU2kNXzzn0pBSh5yPDjlUQNEmC26+mlUxELTKTi8bllHAU2kNXzzn0pBSh5yPDjlUQNEmC26+mlUxELTKTi8bllHAU2kNXzzn0pBSh5yPDjlUQNEmC26+mlUxELTKTi8bllHAU2kNXzzn0pBSh5yPDjlUQNEmC26+mlUxELTKTi8bllHAU=');
        audioRef.current.volume = 0.5;
      }
      
      audioRef.current.play()
        .then(() => console.log('🔊 Audio reproducido'))
        .catch(err => console.log('⚠️ Audio bloqueado por navegador:', err.message));
      
      // Limpiar timer anterior si existe
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      
      // Auto cerrar después de 10 segundos
      timerRef.current = setTimeout(() => {
        handleClose();
      }, 10000);
    }
    
    // Cleanup
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [alert]);

  const handleClose = () => {
    console.log('🚫 Cerrando alerta (por usuario o timeout)');
    setVisible(false);
    setTimeout(() => {
      onClose();
    }, 300);
  };

  if (!alert) return null;
  if (!visible) return null;

  return (
    <div 
      className="fixed top-4 right-4 z-[9999] animate-slide-in"
      style={{ zIndex: 9999 }}
    >
      <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl shadow-2xl p-6 min-w-96 max-w-md border-2 border-orange-300">
        <div className="flex items-start space-x-4">
          <div className="flex-shrink-0 bg-white rounded-full p-3">
            <ShoppingCart className="w-8 h-8 text-orange-500 animate-bounce" />
          </div>
          
          <div className="flex-1">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-xl flex items-center space-x-2">
                <Bell className="w-6 h-6 animate-pulse" />
                <span>¡Solicitud de Compra!</span>
              </h3>
              <button 
                onClick={handleClose}
                className="text-white hover:text-gray-200 bg-orange-600 rounded-full p-1 hover:bg-orange-700 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-2">
              <p className="text-white font-bold text-lg">
                👤 {alert.nombre}
              </p>
              <p className="text-orange-50 text-sm leading-relaxed">
                {alert.mensaje}
              </p>
              <p className="text-xs text-orange-200 mt-3">
                📞 {alert.telefono}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}