import React, { useState } from 'react';
import { PhysicianDashboard } from './components/PhysicianDashboard';
import { MobileAppDashboard } from './components/MobileAppDashboard';
import { GiftsDashboard } from './components/GiftsDashboard';

function App() {
  const [activeTab, setActiveTab] = useState<'physician' | 'mobile' | 'gifts'>('physician');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Tab Navigation */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8 overflow-x-auto">
            <button
              onClick={() => setActiveTab('physician')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'physician'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Physician Engagement Dashboard
            </button>
            <button
              onClick={() => setActiveTab('mobile')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'mobile'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Mobile App Usership
            </button>
            <button
              onClick={() => setActiveTab('gifts')}
              className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                activeTab === 'gifts'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Gifts & Awards
            </button>
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'physician' && <PhysicianDashboard />}
      {activeTab === 'mobile' && <MobileAppDashboard />}
      {activeTab === 'gifts' && <GiftsDashboard />}
    </div>
  );
}

export default App;