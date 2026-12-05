import type { AppProps } from 'next/app';
import { ThemeProvider } from 'next-themes';
import '@fontsource-variable/vazirmatn/index.css';
import 'katex/dist/katex.min.css';
import '@xyflow/react/dist/style.css';
import '../styles/site.css';
import '../styles/workspace-extra.css';
import '../styles/study.css';
export default function App({ Component, pageProps }: AppProps) {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
      <Component {...pageProps} />
    </ThemeProvider>
  );
}
