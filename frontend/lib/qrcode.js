import QRCode from 'qrcode';

export class QRManager {
  // Generate QR code with location data
  static async generateLocationQR(latitude, longitude, managerInfo = {}) {
    try {
      // Create simple location object
      const locationData = {
        lat: latitude,
        lon: longitude,
        t: Date.now(), // timestamp
        m: managerInfo.id || 'manager',
        n: managerInfo.name || 'Manager'
      };

      // Convert to compact JSON
      const dataString = JSON.stringify(locationData);
      
      // Generate QR code
      const qrCodeDataUrl = await QRCode.toDataURL(dataString, {
        errorCorrectionLevel: 'M',
        margin: 1,
        width: 250,
        color: {
          dark: '#1e40af', // Blue color
          light: '#ffffff'
        }
      });

      return {
        success: true,
        qrCode: qrCodeDataUrl,
        location: { latitude, longitude },
        data: locationData,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('QR generation error:', error);
      return {
        success: false,
        error: 'Failed to generate QR code'
      };
    }
  }

  // Parse QR code data
  static parseQRData(qrDataString) {
    try {
      const data = JSON.parse(qrDataString);
      return {
        latitude: data.lat,
        longitude: data.lon,
        timestamp: data.t,
        managerId: data.m,
        managerName: data.n,
        original: data
      };
    } catch (error) {
      console.error('QR parse error:', error);
      return null;
    }
  }

  // Download QR code as image
  static downloadQRCode(qrDataUrl, filename = 'manager-location-qr.png') {
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // Copy location data to clipboard
  static copyLocationToClipboard(latitude, longitude) {
    const text = `${latitude}, ${longitude}`;
    navigator.clipboard.writeText(text)
      .then(() => true)
      .catch(() => false);
  }
}