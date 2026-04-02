import { Providers } from "@/presentation/components/providers";

import { getMessages, locales } from "@/lib/i18n";

interface Props {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;

  if (!locales.includes(locale)) {
    throw new Error(`Unsupported locale: ${locale}`);
  }

  const messages = await getMessages(locale);

  return <>{children}</>;
}
