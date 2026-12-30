"use client";

import { useState, useEffect } from "react";

export default function TestClient() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    console.log("FRESH AI: REACT HYDRATION SUCCESSFUL");
    alert("REACT IS WORKING!");
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center gap-6">
      <h1 className="text-3xl font-bold text-cyan-400">
        Fresh AI React Test
      </h1>

      <p>Button clicks: {count}</p>

      <button
        onClick={() => {
          alert("BUTTON IS WORKING!");
          setCount(count + 1);
        }}
        className="bg-cyan-500 text-black p-4 rounded-lg font-bold"
      >
        Test React Button
      </button>
    </main>
  );
}
