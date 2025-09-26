import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  doc,
  updateDoc,
} from "firebase/firestore";

import { ScaleLoader } from "react-spinners";

const override = {
  display: "block",
  margin: "0 auto",
  borderColor: "red",
};

export default function AdminPage() {
  const [tokens, setTokens] = useState([]);
  const [now, setNow] = useState(new Date());
  const [loading, setLoading] = useState(false);
  const [searchPhone, setSearchPhone] = useState("");

  // Filter phone number search
  const filteredTokens = tokens.filter((token) =>
    token.phone.toString().includes(searchPhone)
  );

  // Refresh  every second  update live
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setLoading(true);
    const q = query(collection(db, "tokens"), orderBy("createdAt", "asc"));
    const unsub = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setLoading(false);
      setTokens(list);
    });
    return () => unsub();
  }, []);

  // Function to calculate waiting time
  const handleServe = async (id) => {
    const ref = doc(db, "tokens", id);
    await updateDoc(ref, { status: "served" });
  };

  return (
    <div>
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6 text-gray-800">
          Admin Token Manager
        </h1>
        <div className="flex space-x-6 mb-4">
          <p className="mb-4 text-gray-700 font-medium">
            Waiting Customer Count :{" "}
            <span className="text-blue-600">
              {tokens?.filter((token) => token?.status !== "served").length}
            </span>
          </p>
          <p className="mb-4 text-gray-700 font-medium">
            Total Customer Count :{" "}
            <span className="text-blue-600">{tokens?.length}</span>
          </p>
        </div>

        {/* Search input */}
        <div className="mb-4 flex items-center space-x-2">
          <label>Search by phone number </label>
          <input
            type="text"
            placeholder="Search by phone number"
            value={searchPhone}
            onChange={(e) => setSearchPhone(e.target.value)}
            className="border px-3 py-2 rounded-md w-full sm:w-1/3"
          />
        </div>
        <div className="overflow-x-auto rounded-lg shadow-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-3  text-sm font-semibold text-gray-700">
                  Token
                </th>
                <th className="px-4 py-3  text-sm font-semibold text-gray-700">
                  Phone
                </th>
                <th className="px-4 py-3  text-sm font-semibold text-gray-700">
                  Token Created Date / Time
                </th>
                <th className="px-4 py-3  text-sm font-semibold text-gray-700">
                  Waiting Time
                </th>
                <th className="px-4 py-3  text-sm font-semibold text-gray-700">
                  Status
                </th>
                <th className="px-4 py-3  text-sm font-semibold text-gray-700">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={6} className="mt-5 text-center">
                    <ScaleLoader
                      color="#3d72ff"
                      loading={loading}
                      cssOverride={override}
                      size={50}
                    />
                  </td>
                </tr>
              ) : filteredTokens.length != 0 ? (
                filteredTokens.map((token) => {
                  const date = token.createdAt.toDate();
                  let waitingTime = "";
                  if (token.status !== "served") {
                    const createdAtDate = token.createdAt?.toDate
                      ? token.createdAt.toDate()
                      : new Date();
                    const diffMs = now.getTime() - createdAtDate?.getTime();
                    const minutes = Math.floor(diffMs / 60000);
                    const seconds = Math.floor((diffMs % 60000) / 1000);
                    waitingTime = `${minutes} min ${seconds}`;
                  }

                  return (
                    <tr
                      key={token.id}
                      className="hover:bg-gray-50 transition-colors duration-200 text-gray-700"
                    >
                      <td className="px-4 py-3">{token.tokenNumber}</td>
                      <td className="px-4 py-3">{token.phone}</td>
                      <td className="px-4 py-3">{date.toLocaleString()}</td>
                      <td className="px-4 py-3">
                        {waitingTime === "" ? "-" : waitingTime}
                      </td>
                      <td className="px-4 py-3 capitalize">{token.status}</td>
                      <td className="px-4 py-3">
                        {token.status === "waiting" && (
                          <button
                            onClick={() => handleServe(token.id)}
                            className="bg-green-500 hover:bg-green-600 text-white px-4 py-1 rounded-md transition-colors duration-200"
                          >
                            Serve
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="text-center py-6 text-gray-500">
                    No Data
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
