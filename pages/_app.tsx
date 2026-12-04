import type { AppProps } from 'next/app';
import '@fontsource-variable/vazirmatn/index.css';
import 'katex/dist/katex.min.css';
import '../styles/site.css';
export default function App({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
}
