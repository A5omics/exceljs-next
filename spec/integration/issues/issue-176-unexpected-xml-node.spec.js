const ExcelJS = verquire('exceljs');

describe('github issues', () => {
  it('issue 176 - Unexpected xml node in parseOpen', () => {
    const wb = new ExcelJS.Workbook();
    // passes when the read does not reject
    return wb.xlsx.readFile('./spec/integration/data/test-issue-176.xlsx');
  });
});
