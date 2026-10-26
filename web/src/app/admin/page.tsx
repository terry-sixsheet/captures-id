/** /admin — no screen of its own: the organizer workspace starts at the overview. */
import { redirect } from 'next/navigation';

export default function AdminHome() {
  redirect('/admin/overview');
}
