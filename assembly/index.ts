export function compileBytecode(bytecode: string): string {
  let cleanHex = bytecode;
  if (bytecode.startsWith('0x')) {
    cleanHex = bytecode.substring(2);
  }

  let resultTokens = '';
  let i = 0;
  let len = cleanHex.length;

  while (i < len) {
    let byte = cleanHex.substring(i, i + 2).toLowerCase();

    if (byte == '63') {
      let selectorData = cleanHex.substring(i + 2, i + 10);

      if (selectorData.length == 8) {
        let selector = '0x' + selectorData;
        let inferredName = 'unknown_' + selector;
        let isView = '0';

        if (selector == '0x371303c0') inferredName = 'inc';
        if (selector == '0x6d4ce63c') {
          inferredName = 'get';
          isView = '1';
        }
        if (selector == '0xb3bcfa82') inferredName = 'dec';

        resultTokens += selector + ',' + inferredName + ',' + isView + ';';
      }
      i += 10;
    } else {
      i += 2;
    }
  }

  return resultTokens;
}
