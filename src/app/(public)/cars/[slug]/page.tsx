type CarPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function CarPage({ params }: CarPageProps) {
  const { slug } = await params;
  return (
    <div>
      <h1>Car Page</h1>
      <p>Car Slug: {slug}</p>
      {/* Add your car details or content here */}
    </div>
  );
}
