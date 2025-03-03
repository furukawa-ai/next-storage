import { Header } from "./header";
import { getUser, getAllTeamsForUser } from "@/lib/db/queries";
import { redirect } from "next/navigation";

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUser();
  if (!user) redirect("/sign-in");

  const teams = await getAllTeamsForUser(user.id);
  return (
    <section className="flex flex-col min-h-screen">
      <Header teams={teams} />
      {children}
    </section>
  );
}
