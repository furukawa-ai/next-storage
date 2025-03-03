import { Header } from "./header";
import { getUser } from "@/lib/db/queries/users";
import { getAllTeamsForUser } from "@/lib/db/queries/teams";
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
