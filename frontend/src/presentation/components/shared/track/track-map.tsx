'use client'

import type { ShipmentLocation } from "@/domain/tracking";

interface MapProps {
  locations: ShipmentLocation[]
  origin: string
  destination: string
}
 
export function TrackingMap({ locations, origin, destination }: MapProps) {
  const currentLocation = locations[locations.length - 1]

  return (
    <div className="w-full h-96 bg-gradient-to-b from-blue-50 to-white rounded-lg border border-gray-200 overflow-hidden">
      {/* Simple map visualization using ASCII/text representation */}
      <div className="w-full h-full flex flex-col items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Route representation */}
          <div className="bg-blue-100 rounded-lg p-6 space-y-6">
            {/* Origin */}
            <div className="flex items-start gap-4">
              <div className="w-3 h-3 rounded-full bg-blue-600 mt-1.5 flex-shrink-0" />
              <div>
                <p className="text-xs font-semibold text-gray-500">ORIGIN</p>
                <p className="text-sm font-medium text-gray-900">{origin}</p>
              </div>
            </div>

            {/* Route line with progress */}
            <div className="flex justify-center">
              <div className="w-1 h-12 bg-gradient-to-b from-blue-600 to-amber-500" />
            </div>

            {/* Current Location */}
            {currentLocation && (
              <div className="flex items-start gap-4 bg-white p-4 rounded-lg border border-amber-200">
                <div className="w-3 h-3 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-gray-500">CURRENT LOCATION</p>
                  <p className="text-sm font-medium text-gray-900">{currentLocation.location}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {`${currentLocation.latitude.toFixed(4)}, ${currentLocation.longitude.toFixed(4)}`}
                  </p>
                </div>
              </div>
            )}

            {/* Route line with progress */}
            <div className="flex justify-center">
              <div className="w-1 h-12 bg-gradient-to-b from-amber-500 to-emerald-500" />
            </div>

            {/* Destination */}
            <div className="flex items-start gap-4">
              <div className="w-3 h-3 rounded-full bg-emerald-600 mt-1.5 flex-shrink-0" />
              <div>
                <p className="text-xs font-semibold text-gray-500">DESTINATION</p>
                <p className="text-sm font-medium text-gray-900">{destination}</p>
              </div>
            </div>
          </div>

        </div>

        
      </div>
    </div>
  )
}
