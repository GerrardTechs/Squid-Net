import { TicketDetail } from '@/components/Tickets';
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <TicketDetail id={encodeURIComponent((await params).id)} />;
}
