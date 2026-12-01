import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-2xl font-semibold">Not found</h1>
      <p className="mt-2 text-stone-600">That product is not for sale, or the link is out of date.</p>
      <Link href="/" className="mt-6 inline-block underline">
        Back to the shop
      </Link>
    </div>
  );
}
