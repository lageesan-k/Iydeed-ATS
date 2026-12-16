import { redirect } from 'next/navigation';

// TODO: replace with the public job seeker home page when it is built
export default function Home() {
  redirect('/create-account');
}
