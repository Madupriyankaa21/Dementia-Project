import React from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';
import { useSync } from '../../context/SyncContext';
import { useAccessibility } from '../../context/AccessibilityContext';

export const OfflineBanner: React.FC = () => {
  const { isOnline, pendingSyncCount, isSyncing, syncNow, lastSyncTime } = useSync();
  const { t, highContrast } = useAccessibility();

  if (isOnline && pendingSyncCount === 0) return null;

  return (
    <div
      className={`w-full px-4 py-2 text-sm flex items-center justify-between transition-colors ${
        highContrast
          ? 'bg-black text-white border-b-2 border-white'
          : !isOnline
          ? 'bg-amber-600 text-white'
          : 'bg-teal-700 text-white'
      }`}
    >
      <div className="flex items-center gap-2 mx-auto max-w-7xl w-full justify-between">
        <div className="flex items-center gap-2">
          {!isOnline ? (
            <>
              <WifiOff className="w-4 h-4" />
              <span className="font-medium">
                {t.common.offlineMode} — Core games and cached memories work seamlessly offline.
              </span>
            </>
          ) : (
            <>
              <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>
                {pendingSyncCount} session records pending cloud upload. (Last synced: {lastSyncTime})
              </span>
            </>
          )}
        </div>

        {isOnline && pendingSyncCount > 0 && (
          <button
            onClick={() => syncNow()}
            disabled={isSyncing}
            className="px-3 py-1 bg-white text-teal-800 rounded-lg text-xs font-bold hover:bg-teal-50 transition-colors cursor-pointer"
          >
            {isSyncing ? 'Syncing...' : t.common.syncNow}
          </button>
        )}
      </div>
    </div>
  );
};
