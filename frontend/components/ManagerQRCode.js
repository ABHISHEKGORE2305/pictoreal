'use client';
import { useState, useEffect } from 'react';
import { QRManager } from '@/lib/qrcode';
import {  
  FiCopy, 
  FiDownload, 
  FiRefreshCw, 
  FiMapPin, 
  FiNavigation 
} from 'react-icons/fi';

export default function ManagerQRCode({ user }) {
  const [loading, setLoading] = useState(false);
  const [qrCode, setQrCode] = useState(null);
  const [location, setLocation] = useState(null);
  const [error, setError] = useState('');
  const [locationHistory, setLocationHistory] = useState([]);

  // Check if user is manager/admin
  const isManager = user?.role === 'manager' || user?.role === 'admin';

  // Get current location
  const getCurrentLocation = () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: position.timestamp
          });
        },
        (error) => {
          let errorMessage = 'Failed to get location';
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = 'Location permission denied';
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage = 'Location unavailable';
              break;
            case error.TIMEOUT:
              errorMessage = 'Location request timeout';
              break;
          }
          reject(new Error(errorMessage));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    });
  };

  // Generate QR code with current location
  const generateQRCode = async () => {
    if (!isManager) {
      setError('Only managers can generate location QR codes');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Get current location
      const currentLocation = await getCurrentLocation();
      setLocation(currentLocation);

      // Generate QR code
      const result = await QRManager.generateLocationQR(
        currentLocation.latitude,
        currentLocation.longitude,
        {
          id: user._id,
          name: user.full_name || user.username
        }
      );

      if (result.success) {
        setQrCode(result.qrCode);
        
        // Save to history
        const newEntry = {
          qrCode: result.qrCode,
          location: currentLocation,
          timestamp: new Date().toISOString(),
          data: result.data
        };
        
        setLocationHistory(prev => [newEntry, ...prev.slice(0, 9)]); // Keep last 10
        localStorage.setItem('manager_qr_history', JSON.stringify([newEntry, ...locationHistory.slice(0, 9)]));
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Copy location to clipboard
  const copyLocation = () => {
    if (location) {
      const success = QRManager.copyLocationToClipboard(location.latitude, location.longitude);
      if (success) {
        alert('Location copied to clipboard!');
      } else {
        alert('Failed to copy location');
      }
    }
  };

  // Download QR code
  const downloadQRCode = () => {
    if (qrCode) {
      const filename = `location-${user.username}-${Date.now()}.png`;
      QRManager.downloadQRCode(qrCode, filename);
    }
  };

  // Format coordinates
  const formatCoordinates = (lat, lon) => {
    return {
      lat: lat.toFixed(6),
      lon: lon.toFixed(6),
      full: `${lat.toFixed(6)}, ${lon.toFixed(6)}`
    };
  };

  // Get location accuracy text
  const getAccuracyText = (accuracy) => {
    if (!accuracy) return 'Unknown';
    if (accuracy < 10) return 'High';
    if (accuracy < 50) return 'Good';
    if (accuracy < 100) return 'Moderate';
    return 'Low';
  };

  // Load history from localStorage
  useEffect(() => {
    if (isManager) {
      const savedHistory = localStorage.getItem('manager_qr_history');
      if (savedHistory) {
        try {
          setLocationHistory(JSON.parse(savedHistory));
        } catch (err) {
          console.error('Failed to load QR history:', err);
        }
      }
    }
  }, [isManager]);

  // Auto-generate QR code on component mount if manager
  useEffect(() => {
    if (isManager) {
      generateQRCode();
    }
  }, [isManager]);

  if (!isManager) {
    return null; // Only show for managers
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 flex items-center">
            <div className="mr-2" />
            Manager Location QR
          </h2>
          <p className="text-gray-600 text-sm">
            Share your current location with field staff
          </p>
        </div>
        
        <button
          onClick={generateQRCode}
          disabled={loading}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          <FiRefreshCw className={`mr-2 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Generating...' : 'Refresh QR'}
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}

      {/* Location Info */}
      {location && (
        <div className="mb-6 p-4 bg-blue-50 rounded-lg">
          <div className="flex items-center mb-3">
            <FiMapPin className="text-blue-600 mr-2" />
            <h3 className="font-semibold text-gray-900">Current Location</h3>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Latitude</p>
              <p className="font-mono text-lg font-bold text-gray-900">
                {formatCoordinates(location.latitude, location.longitude).lat}
              </p>
            </div>
            
            <div>
              <p className="text-sm text-gray-600">Longitude</p>
              <p className="font-mono text-lg font-bold text-gray-900">
                {formatCoordinates(location.latitude, location.longitude).lon}
              </p>
            </div>
            
            <div>
              <p className="text-sm text-gray-600">Accuracy</p>
              <p className="font-semibold text-gray-900">
                {getAccuracyText(location.accuracy)}
                {location.accuracy && (
                  <span className="text-gray-600 text-sm ml-2">
                    (±{Math.round(location.accuracy)}m)
                  </span>
                )}
              </p>
            </div>
            
            <div>
              <p className="text-sm text-gray-600">Last Updated</p>
              <p className="font-semibold text-gray-900">
                {new Date().toLocaleTimeString([], { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </p>
            </div>
          </div>
          
          <div className="mt-4 flex space-x-2">
            <button
              onClick={copyLocation}
              className="flex items-center px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
            >
              <FiCopy className="mr-2" />
              Copy Coordinates
            </button>
            
            <button
              onClick={() => {
                const url = `https://www.google.com/maps?q=${location.latitude},${location.longitude}`;
                window.open(url, '_blank');
              }}
              className="flex items-center px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200"
            >
              <FiNavigation className="mr-2" />
              Open in Maps
            </button>
          </div>
        </div>
      )}

      {/* QR Code Display */}
      {qrCode && (
        <div className="mb-6">
          <div className="flex justify-center">
            <div className="relative">
              <img
                src={qrCode}
                alt="Manager Location QR Code"
                className="rounded-lg border-4 border-white shadow-lg"
              />
              <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2">
                <span className="px-3 py-1 bg-blue-600 text-white text-xs font-semibold rounded-full">
                  Manager Location
                </span>
              </div>
            </div>
          </div>
          
          <div className="mt-6 flex justify-center space-x-3">
            <button
              onClick={downloadQRCode}
              className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              <FiDownload className="mr-2" />
              Download QR
            </button>
          </div>
          
          <div className="mt-4 text-center text-sm text-gray-500">
            <p>Scan this QR code to get manager's current location</p>
            <p className="mt-1">Contains: Latitude, Longitude, Timestamp</p>
          </div>
        </div>
      )}

      {/* Location History */}
      {locationHistory.length > 0 && (
        <div className="mt-8 pt-6 border-t">
          <h3 className="font-semibold text-gray-900 mb-4">Recent Locations</h3>
          <div className="space-y-3">
            {locationHistory.map((entry, index) => (
              <div
                key={index}
                className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
              >
                <div className="w-10 h-10 flex-shrink-0 mr-3">
                  <img
                    src={entry.qrCode}
                    alt="QR Code"
                    className="w-full h-full rounded"
                  />
                </div>
                
                <div className="flex-grow">
                  <p className="text-sm font-medium text-gray-900">
                    {formatCoordinates(entry.location.latitude, entry.location.longitude).full}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(entry.timestamp).toLocaleString()}
                  </p>
                </div>
                
                <div className="flex space-x-2">
                  <button
                    onClick={() => {
                      setLocation(entry.location);
                      setQrCode(entry.qrCode);
                    }}
                    className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                  >
                    Load
                  </button>
                  
                  <button
                    onClick={() => QRManager.downloadQRCode(entry.qrCode, `location-${index}.png`)}
                    className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
                  >
                    Save
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="mt-6 pt-6 border-t">
        <h3 className="font-semibold text-gray-900 mb-2">How to use:</h3>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>1. Click "Refresh QR" to update with your current location</li>
          <li>2. Field staff can scan the QR code to get your coordinates</li>
          <li>3. Download or share the QR code as needed</li>
          <li>4. Location accuracy depends on your device's GPS</li>
        </ul>
      </div>
    </div>
  );
}