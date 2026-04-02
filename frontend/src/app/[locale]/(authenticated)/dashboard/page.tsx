import { getMessages } from "@/lib/i18n"; 
import Dashboard from "./Dashboard"; // Move your current dashboard JSX into a separate component

interface Props {
  params: Promise<{ locale: string }>;
}

export default async function DashboardPage({ params }: Props) {
  const { locale } = await params;
  const t = await getMessages(locale);

  return <Dashboard t={t} />;
}
