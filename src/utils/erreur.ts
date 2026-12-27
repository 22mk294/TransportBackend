export class ErreurApp extends Error {
  codeHttp: number;

  constructor(message: string, codeHttp = 500) {
    super(message);
    this.name = 'ErreurApp';
    this.codeHttp = codeHttp;
  }
}
