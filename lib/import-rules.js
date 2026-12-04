(function (root) {
  var FREE_ROW_LIMIT = 500;

  function exceedsFreeTier(rowCount) {
    return rowCount > FREE_ROW_LIMIT;
  }

  function fileKind(fileName) {
    if (typeof fileName !== 'string') return 'missing';
    if (fileName.endsWith('.csv')) return 'csv';
    if (fileName.endsWith('.xlsx')) return 'xlsx';
    return 'unsupported';
  }

  function hasObjectType(value) {
    return typeof value === 'string' && value.length > 0;
  }

  function isBlankCell(cell) {
    return String(cell == null ? '' : cell).trim() === '';
  }

  function isBlankRow(row) {
    if (row == null) return true;
    if (Array.isArray(row)) return row.every(isBlankCell);
    if (typeof row === 'object') {
      var keys = Object.keys(row);
      return keys.length === 0 || keys.every(function (key) { return isBlankCell(row[key]); });
    }
    return isBlankCell(row);
  }

  function presentRows(data) {
    if (!Array.isArray(data)) return [];
    return data.filter(function (row) { return !isBlankRow(row); });
  }

  function sheetBody(matrix) {
    if (!Array.isArray(matrix)) return [];
    return matrix.slice(1);
  }

  var api = {
    FREE_ROW_LIMIT: FREE_ROW_LIMIT,
    exceedsFreeTier: exceedsFreeTier,
    fileKind: fileKind,
    hasObjectType: hasObjectType,
    presentRows: presentRows,
    sheetBody: sheetBody
  };

  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.ImportRules = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
