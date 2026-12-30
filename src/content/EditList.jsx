
import { useState } from "react";

export const EditList = ({ itemId, currentTitle, onUpdated, onCancel }) => {
  const [title, setTitle] = useState(currentTitle || "");
  const [loading, setLoading] = useState(false);

  const handleUpdate = async () => {
    if (!title.trim()) return;

    try {
      setLoading(true);

      const response = await fetch(
        `http://localhost:5000/api/items/${itemId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            item_name: title,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update item");
      }

      const updatedItem = await response.json();

      onUpdated?.(updatedItem);
    } catch (error) {
      console.error(error);
      alert("Failed to update item");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl bg-orange-400 p-5 flex flex-col items-center gap-4 relative rounded-xl mt-10 backdrop-brightness-50">

      <h2 className="text-2xl text-white font-extrabold">
        Edit Item
      </h2>

      <input
        type="text"
        placeholder="Item Name"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="border border-gray-300 rounded-md px-4 focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white w-full h-10 text-xl font-bold shadow-lg"
      />

      <div className="flex gap-3 w-full">
        <button
          onClick={onCancel}
          className="bg-white text-gray-500 py-2 rounded-md w-full h-10 font-bold"
        >
          Cancel
        </button>

        <button
          onClick={handleUpdate}
          disabled={loading || !title.trim()}
          className="bg-white text-orange-400 py-2 rounded-md hover:shadow-lg transition-colors w-full h-10 font-bold disabled:opacity-50"
        >
          {loading ? "Updating..." : "Update"}
        </button>
      </div>

    </div>
  );
};
