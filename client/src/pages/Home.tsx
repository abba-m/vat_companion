import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="px-4 sm:px-0">
      <div className="text-center py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">VAT Companion</h1>
        <p className="text-xl text-gray-600 mb-8">
          Manage your VAT calculations with ease
        </p>
        <div className="flex justify-center gap-4">
          <Link
            to="/sales"
            className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
            View Sales
          </Link>
          <Link
            to="/purchases"
            className="bg-green-600 text-white px-6 py-3 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2">
            View Purchases
          </Link>
          <Link
            to="/account"
            className="bg-purple-600 text-white px-6 py-3 rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2">
            Account Summary
          </Link>
        </div>
      </div>
    </div>
  );
}
