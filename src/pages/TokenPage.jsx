import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { db } from "../firebase";
import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  where,
} from "firebase/firestore";

import { ScaleLoader } from "react-spinners";
import TokenDetails from "../UI/TokenDetails";
import antsLogo from "../assets/ants.png";

const override = {
  display: "block",
  margin: "0 auto",
  borderColor: "red",
};

export default function TokenPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();
  const [message, setMessage] = useState("");
  const [queuePosition, setQueuePosition] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showToken, setShowToken] = useState(false);

  //  hide the token details functiomn
  const handleShowToken = () => {
    setShowToken(true);
    // Hide after 5 seconds
    setTimeout(() => {
      setShowToken(false);
    }, 3000);
  };

  // Function to generating unique random 4 digits token
  const generateUniqueToken = async () => {
    let tokenNumber;
    let exists = true;

    while (exists) {
      tokenNumber = Math.floor(1000 + Math.random() * 9000);

      const q = query(
        collection(db, "tokens"),
        where("tokenNumber", "==", tokenNumber)
      );
      const snap = await getDocs(q);

      exists = !snap.empty; // true if token exists
    }

    return tokenNumber;
  };

  const onSubmit = async (data) => {
    setLoading(true);

    const phone = data?.phone;

    try {
      // Generate the unique token
      const tokenNumber = await generateUniqueToken();
      // Add token to Firestore
      await addDoc(collection(db, "tokens"), {
        phone,
        status: "waiting",
        createdAt: new Date(),
        tokenNumber,
      });

      // Get current queue position 
      const q = query(collection(db, "tokens"), orderBy("createdAt", "asc"));
      const snap = await getDocs(q);
      const position = snap.docs.filter(
        (doc) => doc.data().status === "waiting"
      ).length;
      setLoading(false);
      setQueuePosition(position);
      setMessage(` ${tokenNumber}`);
      handleShowToken(false);
      reset();
    } catch (error) {
      console.error("Error generating token", error);
      setMessage("Failed to generate token");
    }
  };

  return (
    <div className="flex flex-col items-center justify-start  bg-gray-100 px-4 overflow-hidden py-6">
      <img src={antsLogo} alt="ants-logo" className="w-32 h-auto" />
      {/* Token Form */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white p-6 rounded-2xl shadow-md w-full max-w-sm sm:max-w-md md:max-w-lg"
      >
        <h1 className="text-xl sm:text-2xl font-bold mb-4 text-center">
          Get Your Token
        </h1>

        <input
          type="tel"
          placeholder="Enter phone number"
          maxLength={10}
          {...register("phone", {
            required: "Phone number is required",
            pattern: {
              value: /^\d{10}$/,
              message: "Enter a valid 10-digit phone number",
            },
            maxLength: {
              value: 10,
              message: "Phone number cannot exceed 10 digits",
            },
          })}
          className="w-full p-3 border rounded mb-2 text-base sm:text-lg"
        />
        {errors.phone && (
          <p className="text-red-500 text-sm sm:text-base mb-2">
            {errors.phone.message}
          </p>
        )}

        <button
          type="submit"
          className="bg-blue-500 text-white px-4 py-3 rounded w-full text-base sm:text-lg hover:bg-blue-600 transition"
        >
          Generate Token
        </button>
      </form>

      {/* Loader */}
      {loading ? (
        <div className="mt-5">
          <ScaleLoader
            color="#3d72ff"
            loading={loading}
            cssOverride={override}
            size={50}
          />
        </div>
      ) : (
        message &&
        showToken && <TokenDetails tokenNo={message} counter={queuePosition} />
      )}
    </div>
  );
}
