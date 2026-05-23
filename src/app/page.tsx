import { redirect } from "next/navigation";

export default function Home() {
  // Redirect root to drive dashboard
  redirect("/drive");
}
