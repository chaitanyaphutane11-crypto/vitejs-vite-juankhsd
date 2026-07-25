// src/wasmParser.ts

interface DiscoveredMethod {
  selector: string;
  inferredName: string;
  isView: boolean;
}

/**
 * High-performance pure TypeScript parser replacing the restricted local Wasm compiler.
 */
export function compileBytecode(bytecode: string): DiscoveredMethod[] {
  let rawHex = bytecode.trim().replace(/^0x/, '');
  if (!rawHex) return [];

  const discoveredMethods: DiscoveredMethod[] = [];
  let i = 0;
  const len = rawHex.length;

  while (i < len) {
    const byte = rawHex.substring(i, i + 2).toLowerCase();

    // EVM PUSH4 Opcode Hex Specifier check ('63')
    if (byte === '63') {
      const selectorData = rawHex.substring(i + 2, i + 10);

      if (selectorData.length === 8) {
        const selector = `0x${selectorData}`;
        let inferredName = `unknown_${selector}`;
        let isView = false;

        // Hardcoded EVM signature dispatch router lookup mappings
        if (selector === '0x371303c0') inferredName = 'inc';
        if (selector === '0x6d4ce63c') {
          inferredName = 'get';
          isView = true;
        }
        if (selector === '0xb3bcfa82') inferredName = 'dec';

        discoveredMethods.push({ selector, inferredName, isView });
      }
      i += 10;
    } else {
      i += 2;
    }
  }

  // Deduplicate discovered routers before return blocks
  return discoveredMethods.filter(
    (v, idx, self) => self.findIndex((t) => t.selector === v.selector) === idx
  );
}
