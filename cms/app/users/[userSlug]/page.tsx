import UserPage from "@/components/pages/UserPage";

export default async function User({
  params,
}: {
  params: Promise<{ userSlug: string }>;
}) {
  const { userSlug } = await params;

  return <UserPage userSlug={userSlug} />;
}
