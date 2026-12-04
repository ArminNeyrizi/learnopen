import Document, { Html, Head, Main, NextScript, type DocumentContext } from 'next/document';
export default class SiteDocument extends Document<{ english: boolean }> {
  static async getInitialProps(ctx: DocumentContext) {
    return {
      ...(await Document.getInitialProps(ctx)),
      english: /^\/en(?:\/|\?|$)/.test(ctx.req?.url || ''),
    };
  }
  render() {
    const en = this.props.english;
    return (
      <Html lang={en ? 'en' : 'fa'} dir={en ? 'ltr' : 'rtl'} suppressHydrationWarning>
        <Head />
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}
