import { OrderDetail } from '@/components/Shop';
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <OrderDetail id={encodeURIComponent((await params).id)} />;
}
