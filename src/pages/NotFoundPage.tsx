import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export function NotFoundPage() {
  const { t } = useLanguage();

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
      <div className="font-editorial text-8xl font-semibold text-accent">
        {t.notFound.code}
      </div>
      <h1 className="mt-4 font-editorial text-3xl font-semibold text-ink sm:text-4xl">
        {t.notFound.title}
      </h1>
      <p className="mt-2 text-sm text-muted sm:text-base">{t.notFound.body}</p>
      <Link
        to="/"
        className="mt-8 rounded-full bg-ink px-7 py-3 text-sm font-semibold text-alabaster transition hover:bg-accent"
      >
        {t.notFound.cta}
      </Link>
    </div>
  );
}
