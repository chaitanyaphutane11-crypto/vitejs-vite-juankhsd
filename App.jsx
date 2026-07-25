import React, { useState, useEffect } from 'react';
import { instantiate } from '../build/release.js';

export default function App() {
  const [bytecodeHex, setBytecodeHex] = useState(
    '60043610601c5760003560e01c806b3bcfa821460215780636d4ce63371303c075b600080fd5b6001565b600256'
  );
  const [targetAddress, setTargetAddress] = useState(
    '0x406e5ff58036eee55e9c11a9927943130350d3ac'
  );
  const [generatedCode, setGeneratedCode] = useState('');
  const [consoleLogs, setConsoleLogs] = useState('');
  const [wasmInstance, setWasmInstance] = useState(null);

  // Synchronously boot up our pre-compiled base64 binary module asset on viewport mount
  useEffect(() => {
    instantiate(new WebAssembly.Memory({ initial: 1 }), {})
      .then((instance) => {
        setWasmInstance(instance.exports);
        setConsoleLogs(
          '>> Base64 Inlined WebAssembly Module loaded via terminal-build pipeline!'
        );
      })
      .catch((err) => {
        setConsoleLogs(
          `>> Failed compiling inline Wasm module structures: ${err.message}`
        );
      });
  }, []);

  const runWasmCompilation = () => {
    if (!wasmInstance) {
      setConsoleLogs(
        'Error: WebAssembly execution module context remains uninitialized.'
      );
      return;
    }

    setConsoleLogs(
      '>> Streaming payload to isolated high-performance Wasm sandbox...'
    );
    const rawTokens = wasmInstance.scanEvmBytecode(bytecodeHex.trim());

    if (!rawTokens) {
      setConsoleLogs(
        '>> Wasm Execution Complete: No valid 4-byte execution entry markers discovered.'
      );
      setGeneratedCode('');
      return;
    }

    // Unpack shared text string arrays from our Wasm linear heap interface safely
    const discoveredMethods = rawTokens.split(';').map((tokenBlock) => {
      const parts = tokenBlock.split(',');
      return {
        selector: parts[0],
        inferredName: parts[1],
        isView: parts[2] === 'true',
      };
    });

    const uniqueMethods = discoveredMethods.filter(
      (v, idx, self) => self.findIndex((t) => t.selector === v.selector) === idx
    );

    setConsoleLogs(
      (prev) =>
        `${prev}\n>> WebAssembly extracted ${uniqueMethods.length} unique signature interfaces.\n>> Emitting structural Ethers.js v6 classes...`
    );

    const classTemplate = buildEthersClass(uniqueMethods);
    setGeneratedCode(classTemplate);
    setConsoleLogs(
      (prev) =>
        `${prev}\n>> SUCCESS: High-speed compilation completed successfully!`
    );
  };

  const buildEthersClass = (methods) => {
    const methodsBlock = methods
      .map((m) => {
        if (m.isView) {
          return `  /**\n   * Read-only Query Method for Selector: ${m.selector}\n   * Inferred Name: ${m.inferredName}()\n   */\n  async ${m.inferredName}() {\n    if (!this.runner.call) throw new Error("Attached provider missing read runner capabilities.");\n    const rawResult = await this.runner.call({ to: this.address, data: '${m.selector}' });\n    if (rawResult === '0x' || rawResult === '0x00') return 0n;\n    return BigInt(rawResult);\n  }`;
        } else {
          return `  /**\n   * Mutating Transaction Method for Selector: ${m.selector}\n   * Inferred Name: ${m.inferredName}()\n   */\n  async ${m.inferredName}() {\n    if (!this.runner.sendTransaction) throw new Error("Attached signer missing execution context.");\n    return await this.runner.sendTransaction({ to: this.address, data: '${m.selector}' });\n  }`;
        }
      })
      .join('\n\n');

    return `// AUTO-GENERATED VIA HIGH-PERFORMANCE WEB ASSEMBLY TRANSCOMPILER\nimport { ethers } from 'ethers';\n\nexport class BytecodeGeneratedContract {\n  constructor(address, runner) {\n    this.address = address;\n    this.runner = runner;\n  }\n\n  connect(runner) {\n    return new BytecodeGeneratedContract(this.address, runner);\n  }\n\n${methodsBlock}\n}`.trim();
  };

  return (
    <div
      style={{
        padding: '24px',
        maxWidth: '900px',
        margin: '20px auto',
        fontFamily: 'sans-serif',
        backgroundColor: '#F9FAFB',
        borderRadius: '16px',
        border: '1px solid #E5E7EB',
      }}
    >
      <div
        style={{
          borderBottom: '1px solid #E5E7EB',
          paddingBottom: '12px',
          marginBottom: '24px',
        }}
      >
        <h2 style={{ margin: '0 0 4px 0', color: '#111827' }}>
          Gencalls Online Web Tool (Wasm Powered)
        </h2>
        <p style={{ margin: 0, color: '#6B7280', fontSize: '13px' }}>
          Compile raw contract bytecode vectors directly into Ethers.js classes
          via WebAssembly speed
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1.5fr',
          gap: '24px',
        }}
      >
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
              CONTRACT BLOCKCHAIN ADDRESS
            </label>
            <input
              type="text"
              value={targetAddress}
              onChange={(e) => setTargetAddress(e.target.value)}
              style={{
                width: '93%',
                padding: '8px',
                border: '1px solid #D1D5DB',
                borderRadius: '8px',
                fontFamily: 'monospace',
                fontSize: '12px',
              }}
            />
          </div>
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
              RUNTIME BYTECODE (HEX)
            </label>
            <textarea
              rows={6}
              value={bytecodeHex}
              onChange={(e) => setBytecodeHex(e.target.value)}
              style={{
                width: '93%',
                padding: '8px',
                border: '1px solid #D1D5DB',
                borderRadius: '8px',
                fontFamily: 'monospace',
                fontSize: '11px',
                resize: 'none',
              }}
            />
          </div>
          <button
            onClick={runWasmCompilation}
            style={{
              width: '100%',
              padding: '10px',
              backgroundColor: '#4F46E5',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 'bold',
              cursor: 'pointer',
              fontSize: '13px',
            }}
          >
            Run Wasm Compiler
          </button>
          {consoleLogs && (
            <div
              style={{
                padding: '12px',
                backgroundColor: '#111827',
                color: '#10B981',
                borderRadius: '8px',
                fontFamily: 'monospace',
                fontSize: '11px',
                whiteSpace: 'pre-wrap',
                lineHeight: '1.4',
              }}
            >
              {consoleLogs}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <label
            style={{
              display: 'block',
              fontSize: '11px',
              fontWeight: 'bold',
              color: '#4B5563',
              marginBottom: '6px',
            }}
          >
            AUTO-GENERATED CLASS MODULE OUTPUT
          </label>
          <textarea
            readOnly
            value={
              generatedCode ||
              '// Click "Run Wasm Compiler" to compile your bytecode array via AssemblyScript...'
            }
            style={{
              width: '95%',
              flex: 1,
              minHeight: '320px',
              padding: '12px',
              border: '1px solid #D1D5DB',
              borderRadius: '8px',
              fontFamily: 'monospace',
              fontSize: '11px',
              backgroundColor: '#F3F4F6',
              color: '#374151',
              lineHeight: '1.5',
            }}
          />
        </div>
      </div>
    </div>
  );
}
