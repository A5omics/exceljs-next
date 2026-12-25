const csvStream = require('../../../lib/csv/csv-stream');

function parseInChunks(text, chunkSize) {
  return new Promise(resolve => {
    const rows = [];
    const stream = csvStream.parse({});
    stream.on('data', row => rows.push(row));
    stream.on('error', error => resolve({rows, error: error.message}));
    stream.on('end', () => resolve({rows}));
    for (let i = 0; i < text.length; i += chunkSize) stream.write(text.slice(i, i + chunkSize));
    stream.end();
  });
}

describe('csv-stream with very long rows', () => {
  const SIZE = 2 * 1024 * 1024;

  it('rejects a quote that never closes without re-reading the row on every chunk', async function() {
    this.timeout(5000);
    const {rows, error} = await parseInChunks(`a,b\n"${'x'.repeat(SIZE)}`, 1024);
    expect(rows).to.deep.equal([['a', 'b']]);
    expect(error).to.match(/^Parse Error: missing closing/);
  });

  it('reads a long quoted field, and the rows after it', async function() {
    this.timeout(5000);
    const field = 'x\n'.repeat(SIZE / 2);
    const {rows, error} = await parseInChunks(`"${field}",1\nc,2\nd,3`, 1024);
    expect(error).to.equal(undefined);
    expect(rows).to.deep.equal([[field, '1'], ['c', '2'], ['d', '3']]);
  });

  it('reads a row with very many columns', async function() {
    this.timeout(5000);
    const row = `${'a,'.repeat(SIZE / 8)}z`;
    const {rows, error} = await parseInChunks(`${row}\nc,2`, 1024);
    expect(error).to.equal(undefined);
    expect(rows.length).to.equal(2);
    expect(rows[0].join(',')).to.equal(row);
    expect(rows[1]).to.deep.equal(['c', '2']);
  });

  it('still emits short rows as soon as they are complete', done => {
    const stream = csvStream.parse({});
    stream.on('data', row => {
      expect(row).to.deep.equal(['a', 'b']);
      done();
    });
    stream.write('a,');
    stream.write('b');
    stream.write('\nc');
  });
});
