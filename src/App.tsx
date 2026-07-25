import React, { useState } from 'react';
import { compileBytecode } from './wasmParser';

interface DiscoveredMethod {
  selector: string;
  inferredName: string;
  isView: boolean;
}

export default function App() {
  const [bytecodeHex, setBytecodeHex] = useState<string>(
    '60043610601c5760003560e01c8063371303c01460215780636d4ce63c146026575b600080fd5b6001565b600256'
  );

  const [parsedMethods, setParsedMethods] = useState<DiscoveredMethod[]>([]);
  const [errorLog, setErrorLog] = useState<string>('');

  const handleNativeParse = () => {
    let rawHex = bytecodeHex.trim().replace(/^0x/, '');
    if (!rawHex) {
      setErrorLog('Please enter a valid bytecode hex string.');
      return;
    }

    setErrorLog('');
    const methods = compileBytecode(rawHex);

    if (methods.length === 0) {
      setParsedMethods([]);
      setErrorLog(
        'Parser Status: Scanned bytecode sequence entirely but zero function router entry markers were found.'
      );
      return;
    }

    setParsedMethods(methods);
  };

  return (
    <div
      style={{
        padding: '24px',
        maxWidth: '650px',
        margin: '40px auto',
        fontFamily: 'sans-serif',
        backgroundColor: '#FFFFFF',
        borderRadius: '12px',
        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
        border: '1px solid #E5E7EB',
      }}
    >
      <div style={{ marginBottom: '20px' }}>
        <h2 style={{ margin: '0 0 4px 0', color: '#1F2937' }}>
          High-Performance EVM Parser Engine
        </h2>
        <span
          style={{ fontSize: '12px', color: '#10B981', fontWeight: 'bold' }}
        >
          ⚡ Parser Core Environment Active
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label
            style={{
              display: 'block',
              fontSize: '11px',
              fontWeight: 'bold',
              color: '#4B5563',
              marginBottom: '6px',
            }}
          >
            INPUT CONTRACT RUNTIME BYTECODE
          </label>
          <textarea
            rows={4}
            value={bytecodeHex}
            onChange={(e) =>
              setBytesetHex ? setBytecodeHex(e.target.value) : null
            }
            style={{
              width: '96%',
              padding: '10px',
              borderRadius: '6px',
              border: '1px solid #D1D5DB',
              fontFamily: 'monospace',
              fontSize: '12px',
              resize: 'none',
            }}
          />
        </div>

        <button
          onClick={handleNativeParse}
          style={{
            width: '100%',
            padding: '12px',
            backgroundColor: '#4F46E5',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            fontWeight: 'bold',
            cursor: 'pointer',
            fontSize: '13px',
          }}
        >
          Parse Bytecode via Native Pipeline
        </button>

        {errorLog && (
          <div
            style={{
              padding: '12px',
              backgroundColor: '#FEF2F2',
              color: '#DC2626',
              borderRadius: '6px',
              fontSize: '12px',
              fontFamily: 'monospace',
            }}
          >
            {errorLog}
          </div>
        )}

        {parsedMethods.length > 0 && (
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '11px',
                fontWeight: 'bold',
                color: '#4B5563',
                marginBottom: '8px',
              }}
            >
              DISCOVERED ROUTER METHODS FROM COMPILED HEAP ARRAY
            </label>
            <div
              style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
            >
              {parsedMethods.map((m, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '10px',
                    backgroundColor: '#F3F4F6',
                    borderRadius: '6px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontFamily: 'monospace',
                    fontSize: '13px',
                  }}
                >
                  <div>
                    <span style={{ color: '#4F46E5', fontWeight: 'bold' }}>
                      {m.inferredName}()
                    </span>
                    <span style={{ color: '#6B7280', marginLeft: '10px' }}>
                      {m.selector}
                    </span>
                  </div>
                  <span
                    style={{
                      fontSize: '11px',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      backgroundColor: m.isView ? '#D1FAE5' : '#DBEAFE',
                      color: m.isView ? '#065F46' : '#1E40AF',
                      fontWeight: 'bold',
                    }}
                  >
                    {m.isView ? 'VIEW' : 'TX'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
