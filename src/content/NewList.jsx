
import { useState } from "react";

export const NewList = ({ onCreated, onCancel }) => {
  const [listName, setListName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!listName.trim()) return;

    try {
      setLoading(true);

      const response = await fetch("http://localhost:5000/api/lists", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          list_name: listName.trim(),
          description: "",
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create list");
      }

      const newList = await response.json();

      onCreated?.(newList);
      setListName("");
    } catch (error) {
      console.error("Create List Error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-[80%] h-auto p-5 flex flex-col items-start gap-4 relative bg-amber-50 rounded-xl mt-10">
      <h2 className="text-2xl text-orange-400 font-extrabold">
        Create New List
      </h2>

      <div className="w-full flex gap-2 text-xl font-bold justify-between">
        <input
          type="text"
          placeholder="List Name"
          value={listName}
          onChange={(e) => setListName(e.target.value)}
          className="border border-gray-300 rounded-md px-4 focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white w-full h-10"
        />

        <button
          onClick={handleCreate}
          disabled={loading || !listName.trim()}
          className="bg-orange-400 text-white py-2 px-4 rounded-md hover:bg-orange-500 transition-colors w-full h-10 disabled:opacity-50"
        >
          {loading ? "Creating..." : "Create"}
        </button>
      </div>

      <button
        onClick={onCancel}
        className="text-gray-500 hover:text-gray-800 text-sm"
      >
        Cancel
      </button>
    </div>
  );
};
