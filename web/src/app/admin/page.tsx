/** /admin — no screen of its own: the organizer workspace starts at the events list (E1). */
import { redirect } from 'next/navigation';

export default function AdminHome() {
  redirect('/admin/events');
}
