import './App.scss';
import { QRScanner } from './components/QRScanner';
import { useState } from 'react';

function App() {
  const [scanResult, setScanResult] = useState<string>('');
  const [enabled, setEnabled] = useState<boolean>(true);

  return (
    <div style={{ height: '100vh', width: '100vw' }}>
      {/* 控制按钮 */}
      <div style={{
        position: 'fixed',
        top: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 10000,
        display: 'flex',
        gap: '10px',
      }}>
        <button
          onClick={() => setEnabled(!enabled)}
          style={{
            padding: '10px 20px',
            fontSize: '16px',
            background: enabled ? '#ff4444' : '#44ff44',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
          }}
        >
          {enabled ? '关闭摄像头' : '开启摄像头'}
        </button>
      </div>

      <QRScanner
        propData={{ 
          scanAreaSize: 300,
          enabled: enabled,
          borderRadius: 16,
        }}
        propState={{
          scanResult: { get: () => scanResult, set: (val) => setScanResult(val) },
        }}
        event={{ 
          onScanComplete: (result: any) => {
            console.log('App 收到扫描结果:', result);
            alert('扫描成功！结果：' + result);
          }
        }}
      />
      
      {scanResult && (
        <div style={{
          position: 'fixed',
          bottom: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'white',
          padding: '20px',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          zIndex: 9999,
        }}>
          <h3>扫描结果：</h3>
          <p>{scanResult}</p>
        </div>
      )}
    </div>
  );
}

export default App;
