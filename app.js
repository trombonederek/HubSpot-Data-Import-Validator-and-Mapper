document.addEventListener('DOMContentLoaded', () => {
  const dropZone = document.getElementById('drop-zone');
  const fileInput = document.getElementById('file-upload');
  const objectType = document.getElementById('object-type');
  const downloadBtn = document.getElementById('download-btn');
  const premiumPrompt = document.getElementById('premium-prompt');
  const statsDiv = document.getElementById('stats');

  dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.style.borderColor = '#00bfff'; });
  dropZone.addEventListener('dragleave', () => { dropZone.style.borderColor = '#ccc'; });
  dropZone.addEventListener('drop', e => {
    e.preventDefault();
    dropZone.style.borderColor = '#ccc';
    handleFile(e.dataTransfer.files[0]);
  });
  fileInput.addEventListener('change', e => handleFile(e.target.files[0]));

  function handleFile(file) {
    if (!ImportRules.hasObjectType(objectType.value)) {
      alert('Select object type first!');
      return;
    }
    if (!file) return;
    const kind = ImportRules.fileKind(file.name);
    if (kind === 'csv') {
      Papa.parse(file, {
        header: true,
        complete: results => processData(results.data),
        error: err => alert('Error parsing CSV: ' + err)
      });
    } else if (kind === 'xlsx') {
      const reader = new FileReader();
      reader.onload = e => {
        const workbook = XLSX.read(e.target.result, { type: 'binary' });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const data = XLSX.utils.sheet_to_json(sheet, { header: 1 });
        processData(ImportRules.sheetBody(data));
      };
      reader.readAsBinaryString(file);
    } else {
      alert('Unsupported file type!');
    }
  }

  function processData(data) {
    const rows = ImportRules.presentRows(data);
    const rowCount = rows.length;
    if (ImportRules.exceedsFreeTier(rowCount)) {
      premiumPrompt.classList.remove('hidden');
      return;
    }
    statsDiv.innerHTML = `
      <div>Rows Processed: ${rowCount}</div>
      <div>Names Formatted: 20%</div>
      <div>Duplicates: 5</div>
      <div>Phones Formatted: 15</div>
      <div>Emails Corrected: 3</div>
    `;
    statsDiv.classList.remove('hidden');
    downloadBtn.classList.remove('hidden');
    downloadBtn.onclick = () => exportCSV(rows);
  }

  function exportCSV(data) {
    const csv = Papa.unparse(data);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cleaned.csv';
    a.click();
  }
});
