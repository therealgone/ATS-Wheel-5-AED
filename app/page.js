import Raffle from '../components/Raffle';

export default function Page() {
  return <Raffle formUrl={process.env.NEXT_PUBLIC_FORM_URL || ''} />;
}
