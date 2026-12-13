import { useEffect, useRef, useState } from 'react';
import { Maximize, Minimize, ListChecks } from 'lucide-react';
import { useSite, type Page } from './shared';
import styles from './ReaderTools.module.css';

export function ReaderTools({ data }: { data: Page }) {
  const { t, href } = useSite();
  const exercise = data.lessonMap?.exercise;
  const [focused, setFocused] = useState(false);
  const [sections, setSections] = useState<HTMLElement[]>([]);
  const bar = useRef<HTMLDivElement>(null);
  const meter = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const article = document.getElementById('lesson-content');
    if (!article) return;
    setSections(Array.from(article.querySelectorAll<HTMLElement>(
      '.prose h2, .prose h3, .authored-map-preview, .references h2'
    )).filter(node => node.getAttribute('aria-label') || node.textContent?.trim()));
    function measure() {
      if (!article || !meter.current) return;
      const rect = article.getBoundingClientRect();
      const fraction = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / Math.max(1, rect.height)));
      meter.current.style.transform = 'scaleX(' + fraction + ')';
    }
    const resize = new ResizeObserver(measure);
    resize.observe(article);
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    measure();
    return () => {
      resize.disconnect();
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
    };
  }, []);

  useEffect(() => {
    if (!focused) return;
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented && !document.querySelector('dialog[open]')) {
        setFocused(false);
      }
    }
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [focused]);

  const Icon = focused ? Minimize : Maximize;
  return <div ref={bar} className={styles.bar} data-reader-focus={focused}
    role="group" aria-label={t('ابزار مطالعه', 'Reading tools')}>
    {sections.length > 0 ? <select aria-label={t('فهرست درس', 'Lesson outline')} value=""
      onChange={event => {
        const node = sections[Number(event.target.value)];
        if (!node || !event.target.value) return;
        node.tabIndex = -1;
        node.focus({ preventScroll: true });
        window.scrollBy(0, node.getBoundingClientRect().top - (bar.current?.offsetHeight || 0) - 18);
      }}>
      <option value="" disabled>{t('فهرست درس', 'Lesson outline')}</option>
      {sections.map((node, i) => <option key={i} value={i} dir="auto">
        {node.tagName === 'H3' ? '– ' : ''}{node.getAttribute('aria-label') || node.textContent}
      </option>)}
    </select> : <a href="#lesson-content">{t('متن درس','Lesson')}</a>}
    {exercise && <a className={styles.practice} href={href('entry/'+exercise.id, {
      practice:'study', field:exercise.field, course:exercise.course, topic:exercise.topic
    })}><ListChecks size={16} aria-hidden/>{t('تمرین','Practice')}</a>}
    <button type="button" aria-pressed={focused} onClick={() => setFocused(!focused)}>
      <Icon size={15} aria-hidden/>{focused ? t('خروج از تمرکز','Exit focus') : t('تمرکز','Focus')}
    </button>
    <div className={styles.meter} ref={meter} aria-hidden="true"/>
  </div>;
}
