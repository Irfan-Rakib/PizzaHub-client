import { redirect } from "next/navigation";

export default function Success({ searchParams }) {
  const session_id = searchParams?.session_id;
  if (!session_id) redirect("/payment/cancel");
  redirect(`/payment/success?session_id=${session_id}`);
}
