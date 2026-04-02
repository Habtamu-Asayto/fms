import { getMessages } from "@/lib/i18n";
import LoginForm from "./LoginForm";

interface Props {
  params: Promise<{ locale: string }>;
}

export default async function LoginPage({ params }: Props) {
  const { locale } = await params;

  const t = await getMessages(locale); 

  return <LoginForm t={t} />;
}
