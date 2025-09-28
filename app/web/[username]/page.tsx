import Profile from "@/components/profile/Profile";

type Props = { params: { username: string } };

export default async function ProfilePage({ params }: Props) {
  const { username } = await params;

  return (
    <main className="min-h-dvh flex flex-col items-center justify-center p-12">
      <Profile username={username} />
    </main>
  );
}
