import WikiPage from '@/components/WikiPage';

/**
 * Главная страница — Server Component обёртка
 * Интерактивность делегирована клиентскому WikiPage
 */
export default function HomePage() {
  return <WikiPage />;
}
