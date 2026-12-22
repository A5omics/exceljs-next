const {PassThrough} = require('stream');

const ExcelJS = verquire('exceljs');

async function readSheets(buffer) {
  const stream = new PassThrough();
  stream.end(Buffer.from(buffer));
  const sheets = {};
  const reader = new ExcelJS.stream.xlsx.WorkbookReader(stream, {});
  for await (const worksheet of reader) {
    sheets[worksheet.name] = 0;
    // eslint-disable-next-line no-unused-vars
    for await (const row of worksheet) sheets[worksheet.name]++;
  }
  return sheets;
}

describe('github issues', () => {
  it('issue 3064, 2790 - the stream reader returns every sheet, every time', async () => {
    const workbook = new ExcelJS.Workbook();
    const expected = {};
    for (let s = 1; s <= 3; s++) {
      const worksheet = workbook.addWorksheet(`Sheet ${s}`);
      for (let r = 0; r < s; r++) worksheet.addRow([s, r]);
      expected[`Sheet ${s}`] = s;
    }
    const buffer = await workbook.xlsx.writeBuffer();

    for (let i = 0; i < 20; i++) {
      // eslint-disable-next-line no-await-in-loop
      expect(await readSheets(buffer)).to.deep.equal(expected);
    }
  });
});
