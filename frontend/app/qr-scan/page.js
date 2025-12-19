"use client";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { attendanceAPI } from "@/lib/api";
import QRScanner from "@/components/QRScanner";

export default function QRScanPage() {
  const { user } = useAuth();
  const router = useRouter();

  if (!user) {
    router.push("/login");
    return null;
  }

  const handleScanComplete = (scannedData) => {
    console.log("Scanned location:", scannedData);
    // alert(`Location received: ${scannedData.latitude}, ${scannedData.longitude}`);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        const userLat = position.coords.latitude;
        const userLong = position.coords.longitude;
        const managerLat = scannedData.latitude;
        const managerLong = scannedData.longitude;
        const R = 6371e3; // metres
        const φ1 = (userLat * Math.PI) / 180; // φ, λ in radians
        const φ2 = (managerLat * Math.PI) / 180;
        const Δφ = ((managerLat - userLat) * Math.PI) / 180;
        const Δλ = ((managerLong - userLong) * Math.PI) / 180;

        const a =
          Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
          Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        const d = R * c; // in metres
        alert(`Distance to manager: ${d} m`);
        if (d < 100) {
          const location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };

          await attendanceAPI.checkIn({
            user_id: user._id,
            location: JSON.stringify(location),
          });
        }
      });
    }
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Scan Manager QR Code
        </h1>
        <p className="text-gray-600">
          Scan a manager's QR code to get their location
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <QRScanner onScanComplete={handleScanComplete} />
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Instructions</h2>

          <div className="space-y-4">
            <div className="flex items-start">
              <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                <span className="text-blue-600 font-bold">1</span>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Get QR Code</h3>
                <p className="text-gray-600 text-sm">
                  Ask your manager for their location QR code. This should be
                  displayed on their dashboard.
                </p>
              </div>
            </div>

            <div className="flex items-start">
              <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                <span className="text-blue-600 font-bold">2</span>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Scan Code</h3>
                <p className="text-gray-600 text-sm">
                  Use your device camera to scan the QR code. Make sure the code
                  is clearly visible and well-lit.
                </p>
              </div>
            </div>

            <div className="flex items-start">
              <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                <span className="text-blue-600 font-bold">3</span>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Get Location</h3>
                <p className="text-gray-600 text-sm">
                  After scanning, you'll see the manager's coordinates. You can
                  copy them or open in maps.
                </p>
              </div>
            </div>

            <div className="flex items-start">
              <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                <span className="text-blue-600 font-bold">4</span>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Navigate</h3>
                <p className="text-gray-600 text-sm">
                  Click "Open Maps" to get directions to the manager's location
                  using Google Maps.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h3 className="font-semibold text-yellow-900 mb-2">
              Important Notes:
            </h3>
            <ul className="text-sm text-yellow-700 space-y-1">
              <li>• Location accuracy depends on manager's device GPS</li>
              <li>• QR codes expire after some time for security</li>
              <li>• Always verify location with manager if possible</li>
              <li>• Use in well-lit areas for better scanning</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
