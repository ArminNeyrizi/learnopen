import fs from 'node:fs';
import path from 'node:path';
import Head from 'next/head';
import { Cards, Card } from 'fumadocs-ui/components/card';
import { renderMarkdown } from '../../server/render.mjs';
const chapters = [
  ['index', 'راهنمای محصول یونی‌پدیا', 'Learn Everything؛ مأموریت، چشم‌انداز و اصول محصول'],
  ['architecture', 'معماری و داده', 'معماری جاری، دانش واحد و روابط آموزشی'],
  ['development', 'توسعه و آزمون', 'اجرای محلی و مسیر تغییر کد'],
  ['roadmap', 'نقشهٔ توسعه', 'توسعهٔ مرحله‌ای، اولویت‌ها و شاخص‌های یادگیری'],
  ['feedback', 'بازخورد و حاکمیت', 'توسعهٔ بازخورد‌محور، نقشهٔ راه عمومی و داوری'],
  ['decisions', 'تاریخچهٔ تصمیمات', 'جمع‌بندی گفتگوها، نقدها و پرسش‌های باز'],
];
export function getStaticPaths() {
  return {
    paths: chapters.map(([key]) => ({ params: { slug: key === 'index' ? [] : [key] } })),
    fallback: false,
  };
}
export function getStaticProps({ params }: { params: { slug?: string[] } }) {
  const key = params.slug?.[0] || 'index';
  const chapter = chapters.find((c) => c[0] === key)!;
  return {
    props: {
      title: chapter[1],
      html: renderMarkdown(
        fs.readFileSync(path.join(process.cwd(), 'content/docs', key + '.md'), 'utf8'),
      ),
    },
  };
}
export default function Docs({ title, html }: { title: string; html: string }) {
  return (
    <main className="main-inner" dir="rtl">
      <Head>
        <title>{title} | یونی‌پدیا</title>
      </Head>
      <a href="/fa">بازگشت به دانشنامه</a>
      <h1>{title}</h1>
      <article className="panel prose" dangerouslySetInnerHTML={{ __html: html }} />
      <nav aria-label="فصل‌های راهنما">
        <Cards className="subject-grid">
          {chapters.map(([key, label, description]) => (
            <Card
              className="panel"
              key={key}
              title={label}
              description={description}
              href={key === 'index' ? '/docs' : '/docs/' + key}
            />
          ))}
        </Cards>
      </nav>
    </main>
  );
}
