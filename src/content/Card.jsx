import { useState } from "react";
import { Icon } from "@iconify/react";
import { EditList } from "./EditList";

const API_URL = "http://localhost:5000/api/items";
const overlayClass =
  "fixed inset-0 z-50 bg-black/50 flex justify-center items-center p-5";

const HoverIcon = ({ icon, hoverIcon, active = false, onClick }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <Icon
      icon={isHovered || active ? hoverIcon : icon}
      className="text-white text-4xl cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
    />
  );
};

export const Card = ({
  id,
  title = "Card Title",
  image,
  isCompleted = false,
  onUpdated,
  onDeleted,
}) => {
  const [editingItem, setEditingItem] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null); 
  const [loading, setLoading] = useState(false);

  const isDelete = confirmAction === "delete";

  const handleConfirm = async () => {
    if (!id || !confirmAction) return;
    setLoading(true);

    try {
      const response = isDelete
        ? await fetch(`${API_URL}/${id}`, { method: "DELETE" })
        : await fetch(`${API_URL}/${id}/complete`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ is_completed: !isCompleted }),
          });

      if (!response.ok) throw new Error("Action failed");

      const data = await response.json();

      if (isDelete) onDeleted?.(id);
      else onUpdated?.(data);

      setConfirmAction(null);
    } catch (error) {
      console.error(error);
      alert("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="w-full relative rounded-lg overflow-hidden">
        <img
          src={image}
          alt={title}
          className="w-full h-auto min-h-40 object-cover brightness-50"
        />

        <div className="absolute inset-0 p-3 flex flex-col justify-between">
          <h3 className="text-white text-lg font-bold">{title}</h3>

          <div className="flex justify-around">
            <HoverIcon
              icon="akar-icons:backspace"
              hoverIcon="akar-icons:backspace-fill"
              onClick={() => setConfirmAction("delete")}
            />
            <HoverIcon
              icon="bitcoin-icons:edit-outline"
              hoverIcon="bitcoin-icons:edit-filled"
              onClick={() => setEditingItem(true)}
            />
            <HoverIcon
              icon="akar-icons:circle-check"
              hoverIcon="akar-icons:circle-check-fill"
              active={isCompleted}
              onClick={() => setConfirmAction("complete")}
            />
          </div>
        </div>
      </div>

      {editingItem && (
        <div className={overlayClass}>
          <EditList
            itemId={id}
            currentTitle={title}
            onCancel={() => setEditingItem(false)}
            onUpdated={(updatedItem) => {
              onUpdated?.(updatedItem);
              setEditingItem(false);
            }}
          />
        </div>
      )}

      {confirmAction && (
        <div className={overlayClass}>
          <div className="bg-white rounded-xl p-6 w-full max-w-sm shadow-xl">
            <h2 className="text-xl font-bold mb-2">
              {isDelete ? "Delete Item?" : "Update Item?"}
            </h2>

            <p className="text-gray-600 mb-6 font-bold">
              {isDelete
                ? `Are you sure you want to delete "${title}"? This action cannot be undone.`
                : `Are you sure you want to mark "${title}" as ${isCompleted ? "not completed" : "completed"}?`}
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmAction(null)}
                disabled={loading}
                className="px-4 py-2 rounded-lg border border-gray-300 font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                disabled={loading}
                className={`px-4 py-2 rounded-lg text-white font-bold ${
                  isDelete
                    ? "bg-red-500 hover:bg-red-600"
                    : "bg-green-600 hover:bg-green-700"
                }`}
              >
                {loading ? "Processing..." : isDelete ? "Delete" : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};