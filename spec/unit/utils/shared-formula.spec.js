const {slideFormula} = verquire('utils/shared-formula');

describe('shared-formula', () => {
  describe('slideFormula', () => {
    const expectations = [
      {args: ['A1+1', 'A2', 'A3'], result: 'A2+1'},
      {args: ['A1+1', 'A2', 'B2'], result: 'B1+1'},
      {args: ['SUM(A1:A10)', 'A11', 'B11'], result: 'SUM(B1:B10)'},
      {args: ['$A$1+A1', 'A2', 'A3'], result: '$A$1+A2'},
      {args: ['$A$1+A1', 'A2', 'B2'], result: '$A$1+B1'},
      {args: ['$A1+A1', 'A2', 'A3'], result: '$A2+A2'},
      {args: ['$A1+A1', 'A2', 'B2'], result: '$A1+B1'},
      {args: ['A$1+A1', 'A2', 'A3'], result: 'A$1+A2'},
      {args: ['A$1+A1', 'A2', 'B2'], result: 'B$1+B1'},
      {args: ['Sheet1!A1-ab12!B2', 'A1', 'B2'], result: 'Sheet1!B2-ab12!C3'},
      {args: ['A$1-ab12!B2', 'A1', 'B2'], result: 'B$1-ab12!C3'},
      {args: ['my-sheet_1!$A1+LOG10(A1)', 'A1', 'B2'], result: 'my-sheet_1!$A2+LOG10(B2)'},
      {args: ['a-b-C3', 'A1', 'B2'], result: 'a-b-D4'},
      {args: ['XFD1+XFE1+AAAA1', 'A1', 'A2'], result: 'XFD2+XFE1+AAAA1'},
      {args: ['!A1', 'A1', 'B2'], result: '!B2'},
    ];
    expectations.forEach(({args, result}) => {
      it(`${args[0]} from ${args[1]} to ${args[2]}`, () => {
        expect(slideFormula(...args)).to.equal(result);
      });
    });
  });
});
