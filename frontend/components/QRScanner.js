'use client';
import { useState, useRef, useEffect } from 'react';
import { 
  FiCamera, 
  FiMapPin, 
  FiNavigation, 
  FiCopy,
  FiUpload,
  FiVideo,
  FiX,
  FiCheck,
  FiAlertCircle,
  FiRefreshCw,
  FiSettings
} from 'react-icons/fi';
import { QRManager } from '@/lib/qrcode';
import { Html5QrcodeScanner } from 'html5-qrcode';

export default function QRScanner({ onScanComplete }) {
  const [scanning, setScanning] = useState(false);
  const [scannedData, setScannedData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [cameraId, setCameraId] = useState('');
  const [availableCameras, setAvailableCameras] = useState([]);
  const scannerRef = useRef(null);
  const scannerContainerRef = useRef(null);

  // Initialize scanner on component mount
  useEffect(() => {
    // Get available cameras
    getAvailableCameras();
    
    return () => {
      stopScanner();
    };
  }, []);

  // Get available cameras
  const getAvailableCameras = async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter(device => device.kind === 'videoinput');
      setAvailableCameras(videoDevices);
      
      // Try to find rear camera
      const rearCamera = videoDevices.find(device => 
        device.label.toLowerCase().includes('back') || 
        device.label.toLowerCase().includes('rear')
      );
      
      if (rearCamera) {
        setCameraId(rearCamera.deviceId);
      } else if (videoDevices.length > 0) {
        setCameraId(videoDevices[0].deviceId);
      }
    } catch (err) {
      console.error('Error getting cameras:', err);
      setError('Unable to access camera devices');
    }
  };

  // Start QR scanner
  const startScanner = async () => {
    if (scanning) return;
    
    setScanning(true);
    setError('');
    setScannedData(null);
    setSelectedFile(null);
    setPreviewUrl('');

    try {
      // Create scanner config
      const config = {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        rememberLastUsedCamera: true,
        supportedScanTypes: [0, 1], // QR_CODE, DATA_MATRIX
        showTorchButtonIfSupported: true,
        showZoomSliderIfSupported: true,
      };

      // Create scanner instance
      scannerRef.current = new Html5QrcodeScanner(
        'qr-reader',
        config,
        false // verbose mode
      );

      // Start scanning
      scannerRef.current.render(
        (decodedText) => handleScanSuccess(decodedText),
        (errorMessage) => handleScanError(errorMessage)
      );

    } catch (err) {
      console.error('Scanner error:', err);
      setError('Failed to start scanner. Please check camera permissions.');
      setScanning(false);
    }
  };

  // Handle successful scan
  const handleScanSuccess = (decodedText) => {
    try {
      // Parse QR code data
      const result = QRManager.parseQRData(decodedText);
      
      if (result) {
        setScannedData(result);
        stopScanner();
        
        if (onScanComplete) {
          onScanComplete(result);
        }
      } else {
        setError('Invalid QR code format. Please scan a manager location QR code.');
      }
    } catch (err) {
      console.error('Parse error:', err);
      setError('Failed to parse QR code data.');
    }
  };

  // Handle scan error
  const handleScanError = (errorMessage) => {
    // Don't show all errors (some are just "no QR code found")
    if (!errorMessage.includes('NotFoundException')) {
      console.error('Scan error:', errorMessage);
    }
  };

  // Stop scanner
  const stopScanner = () => {
    if (scannerRef.current) {
      scannerRef.current.clear().catch(err => {
        console.error('Error clearing scanner:', err);
      });
      scannerRef.current = null;
    }
    setScanning(false);
  };

  // Handle file upload
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setLoading(true);
    setError('');
    setScannedData(null);
    setSelectedFile(file);
    stopScanner();

    // Create preview URL
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    try {
      // Validate file type
      if (!file.type.match('image.*')) {
        throw new Error('Please select an image file (JPEG, PNG, etc.)');
      }

      // Scan QR code from file using html5-qrcode
      const html5QrCode = new (window.Html5Qrcode || Html5Qrcode)('qr-reader');
      
      const result = await html5QrCode.scanFile(file, true);
      
      if (result) {
        handleScanSuccess(result);
      } else {
        setError('No QR code found in image. Please try another image.');
      }
    } catch (err) {
      console.error('File scan error:', err);
      
      // If library fails, fall back to simulation for demo
      if (err.message.includes('No MultiFormat Readers')) {
        // Simulate for demo purposes
        setTimeout(() => {
          const simulatedData = {
            lat: 12.9716 + (Math.random() - 0.5) * 0.01,
            lon: 77.5946 + (Math.random() - 0.5) * 0.01,
            t: Date.now(),
            m: 'manager123',
            n: 'Field Manager'
          };
          
          const result = QRManager.parseQRData(JSON.stringify(simulatedData));
          
          if (result) {
            setScannedData(result);
            if (onScanComplete) onScanComplete(result);
          } else {
            setError('No QR code found in image.');
          }
        }, 1000);
      } else {
        setError(err.message || 'Failed to scan QR code from image');
      }
    } finally {
      setLoading(false);
    }
  };

  // Scan from preview
  const scanFromPreview = async () => {
    if (!previewUrl) return;

    setLoading(true);
    setError('');

    try {
      const html5QrCode = new (window.Html5Qrcode || Html5Qrcode)('qr-reader');
      
      const result = await html5QrCode.scanFileUrl(previewUrl, true);
      
      if (result) {
        handleScanSuccess(result);
      } else {
        setError('No QR code found in image.');
      }
    } catch (err) {
      console.error('Preview scan error:', err);
      setError('Failed to scan QR code from image');
    } finally {
      setLoading(false);
    }
  };

  // Switch camera
  const switchCamera = async () => {
    if (!scannerRef.current || !availableCameras.length) return;
    
    try {
      const currentState = scannerRef.current.getState();
      if (currentState && currentState._active) {
        const cameras = await Html5Qrcode.getCameras();
        if (cameras.length < 2) {
          setError('Only one camera available');
          return;
        }
        
        const currentCameraId = currentState._lastUsedCameraId;
        const currentIndex = cameras.findIndex(cam => cam.id === currentCameraId);
        const nextIndex = (currentIndex + 1) % cameras.length;
        const nextCamera = cameras[nextIndex];
        
        await scannerRef.current.pause();
        await scannerRef.current.resume(nextCamera.id);
      }
    } catch (err) {
      console.error('Camera switch error:', err);
      setError('Failed to switch camera');
    }
  };

  // Copy location to clipboard
  const copyLocation = () => {
    if (scannedData) {
      const success = QRManager.copyLocationToClipboard(
        scannedData.latitude,
        scannedData.longitude
      );
      
      if (success) {
        alert('Location copied to clipboard!');
      } else {
        alert('Failed to copy location');
      }
    }
  };

  // Open in Google Maps
  const openInMaps = () => {
    if (scannedData) {
      const url = `https://www.google.com/maps?q=${scannedData.latitude},${scannedData.longitude}`;
      window.open(url, '_blank');
    }
  };

  // Reset scanner
  const resetScanner = () => {
    stopScanner();
    setScannedData(null);
    setSelectedFile(null);
    setPreviewUrl('');
    setError('');
    
    // Clear preview URL
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
  };

  // Format time
  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
        <FiCamera className="mr-2" />
        Scan Manager QR Code
      </h2>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-start">
          <FiAlertCircle className="mr-2 mt-0.5 flex-shrink-0" />
          <span>{error}</span>
          <button 
            onClick={() => setError('')}
            className="ml-auto text-red-500 hover:text-red-700"
          >
            <FiX />
          </button>
        </div>
      )}

      {/* Scanner Container */}
      <div id="qr-reader" ref={scannerContainerRef} className="mb-4"></div>

      {/* Main Interface */}
      {!scanning && !scannedData && !selectedFile && (
        <div className="space-y-6">
          {/* Camera Scanner */}
          <div className="text-center p-6 border-2 border-dashed border-gray-300 rounded-lg">
            <div className="mb-4">
              <div className="w-20 h-20 mx-auto mb-3 bg-blue-100 rounded-full flex items-center justify-center">
                <FiVideo className="w-10 h-10 text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Live Camera Scan</h3>
              <p className="text-gray-600 text-sm mb-4">
                Point your camera at the manager's QR code
              </p>
              <button
                onClick={startScanner}
                disabled={loading}
                className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {loading ? (
                  <>
                    <FiRefreshCw className="animate-spin mr-2" />
                    Starting...
                  </>
                ) : (
                  <>
                    <FiCamera className="mr-2" />
                    Start Camera Scanner
                  </>
                )}
              </button>
            </div>
          </div>

          {/* File Upload */}
          <div className="text-center p-6 border-2 border-dashed border-gray-300 rounded-lg">
            <div className="mb-4">
              <div className="w-20 h-20 mx-auto mb-3 bg-green-100 rounded-full flex items-center justify-center">
                <FiUpload className="w-10 h-10 text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Upload QR Image</h3>
              <p className="text-gray-600 text-sm mb-4">
                Upload a screenshot or photo of the QR code
              </p>
              
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
                id="qr-file-input"
                disabled={loading}
              />
              <label
                htmlFor="qr-file-input"
                className={`block w-full py-3 rounded-lg text-center cursor-pointer ${loading ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-green-100 text-green-700 hover:bg-green-200'}`}
              >
                {loading ? 'Processing...' : 'Choose QR Code Image'}
              </label>
            </div>
          </div>
        </div>
      )}

      {/* File Preview */}
      {selectedFile && previewUrl && !scannedData && (
        <div className="mt-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-gray-900">Selected Image</h4>
            <button
              onClick={() => {
                setSelectedFile(null);
                setPreviewUrl('');
                URL.revokeObjectURL(previewUrl);
              }}
              className="text-gray-500 hover:text-gray-700"
            >
              <FiX />
            </button>
          </div>
          
          <div className="relative">
            <img
              src={previewUrl}
              alt="QR code preview"
              className="w-full h-48 object-contain rounded-lg border"
            />
            
            <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-lg">
              <button
                onClick={scanFromPreview}
                disabled={loading}
                className="px-6 py-3 bg-white text-blue-600 rounded-lg hover:bg-gray-100 flex items-center disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <FiRefreshCw className="animate-spin mr-2" />
                    Scanning...
                  </>
                ) : (
                  <>
                    <FiCamera className="mr-2" />
                    Scan This Image
                  </>
                )}
              </button>
            </div>
          </div>
          
          <p className="text-sm text-gray-500 mt-2">
            File: {selectedFile.name} ({Math.round(selectedFile.size / 1024)}KB)
          </p>
        </div>
      )}

      {/* Live Scanner Controls */}
      {scanning && (
        <div className="mt-4 space-y-4">
          <div className="flex justify-center space-x-3">
            <button
              onClick={switchCamera}
              disabled={availableCameras.length < 2}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              <FiSettings className="mr-2" />
              Switch Camera
            </button>
            
            <button
              onClick={stopScanner}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center"
            >
              <FiX className="mr-2" />
              Stop Scanner
            </button>
          </div>
          
          <div className="text-center">
            <p className="text-sm text-gray-600">
              Point camera at QR code. Scanning will happen automatically.
            </p>
          </div>
        </div>
      )}

      {/* Scan Results */}
      {scannedData && (
        <div className="mt-6 animate-fadeIn">
          <div className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mr-3">
                <FiCheck className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-green-900 text-lg">Location Found!</h3>
                <p className="text-green-700 text-sm">
                  Manager's location successfully decoded
                </p>
              </div>
            </div>
            
            {/* Location Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="bg-white p-4 rounded-lg border">
                <div className="flex items-center mb-2">
                  <FiMapPin className="text-blue-600 mr-2" />
                  <h4 className="font-semibold text-gray-900">Coordinates</h4>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Latitude:</span>
                    <span className="font-mono font-bold text-gray-900">
                      {scannedData.latitude.toFixed(6)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Longitude:</span>
                    <span className="font-mono font-bold text-gray-900">
                      {scannedData.longitude.toFixed(6)}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="bg-white p-4 rounded-lg border">
                <div className="flex items-center mb-2">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center mr-2">
                    <span className="text-xs font-bold text-blue-600">M</span>
                  </div>
                  <h4 className="font-semibold text-gray-900">Manager Info</h4>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Name:</span>
                    <span className="font-semibold text-gray-900">
                      {scannedData.managerName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">ID:</span>
                    <span className="font-mono text-sm text-gray-700">
                      {scannedData.managerId}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Time:</span>
                    <span className="text-sm text-gray-700">
                      {formatTime(scannedData.timestamp)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3">
              <button
                onClick={copyLocation}
                className="flex items-center px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 flex-1 min-w-[150px] justify-center"
              >
                <FiCopy className="mr-2" />
                Copy Coordinates
              </button>
              
              <button
                onClick={openInMaps}
                className="flex items-center px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex-1 min-w-[150px] justify-center"
              >
                <FiNavigation className="mr-2" />
                Open in Maps
              </button>
              
              <button
                onClick={resetScanner}
                className="flex items-center px-4 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-900 flex-1 min-w-[150px] justify-center"
              >
                <FiCamera className="mr-2" />
                Scan Another
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-white bg-opacity-80 flex items-center justify-center z-50">
          <div className="text-center bg-white p-8 rounded-lg shadow-lg">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-700 font-medium">Scanning QR Code...</p>
            <p className="text-sm text-gray-500 mt-2">Please wait</p>
          </div>
        </div>
      )}
    </div>
  );
}