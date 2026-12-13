import { redirect } from 'next/navigation';

// TODO US-031: signed out -> /sign-in; Organization Admin -> /overview; Organization Member -> /workspace
export default function Home() {
  redirect('/overview');
}
