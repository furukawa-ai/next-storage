import { Header } from "./header";
import { getUser } from "@/lib/db/queries/users";
import { redirect } from "next/navigation";
import { getAllTeams } from "@/lib/db/queries/teams";
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUser();
  if (!user) redirect("/sign-in");

  const teams = await getAllTeams(user.id);
  return (
    <section className="flex flex-col min-h-screen">
      {/* <Header teams={teams} /> */}
      {children}
    </section>
  );
}
