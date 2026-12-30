import { useEffect, useState } from "react";
import { CardDash } from "../content/CardDash";
import { Icon } from "@iconify/react";
import { useNavigate } from "react-router-dom";
import { NewList } from "../content/NewList";

const API_URL = "http://localhost:5000/api/lists";

const inputClass =
  "border border-gray-300 rounded-md p-2 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500";
const saveClass =
  "bg-orange-400 text-white px-4 rounded-md hover:bg-orange-500 disabled:opacity-50";
const cancelClass = "bg-red-400 text-white px-4 rounded-md hover:bg-red-500";
const iconClass = "text-3xl cursor-pointer transition-colors";

const request = async (path, errorMessage, options) => {
  const response = await fetch(`${API_URL}${path}`, options);
  if (!response.ok) throw new Error(errorMessage);
  return response;
};

const jsonOptions = (method, body) => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export const Dashboard = () => {
  const navigate = useNavigate();

  const [showNewList, setShowNewList] = useState(false);
  const [lists, setLists] = useState([]);
  const [addingListId, setAddingListId] = useState(null);
  const [editingListId, setEditingListId] = useState(null);
  const [newItemName, setNewItemName] = useState("");
  const [newItemImage, setNewItemImage] = useState("");
  const [editListName, setEditListName] = useState("");

  // FETCH ALL LISTS
  useEffect(() => {
    const fetchLists = async () => {
      try {
        const response = await request("", "Failed to fetch lists");
        setLists(await response.json());
      } catch (error) {
        console.error("Fetch Error:", error);
      }
    };

    fetchLists();
  }, []);

  const updateList = (listId, getChanges) =>
    setLists((prev) =>
      prev.map((list) =>
        list.id === listId ? { ...list, ...getChanges(list) } : list
      )
    );

  const updateAllItems = (getItems) =>
    setLists((prev) =>
      prev.map((list) => ({ ...list, items: getItems(list.items || []) }))
    );

  // Used when a card is updated or completed
  const replaceItem = (newItem) =>
    updateAllItems((items) =>
      items.map((item) => (item.id === newItem.id ? newItem : item))
    );

  const removeItem = (itemId) =>
    updateAllItems((items) => items.filter((item) => item.id !== itemId));

  // CREATE ITEM
  const handleAddItem = async (listId) => {
    try {
      const response = await request(
        `/${listId}/items`,
        "Failed to add item",
        jsonOptions("POST", {
          item_name: newItemName.trim(),
          image_url: newItemImage.trim(),
        })
      );
      const newItem = await response.json();

      updateList(listId, (list) => ({
        items: [...(list.items || []), newItem],
      }));
      setNewItemName("");
      setNewItemImage("");
      setAddingListId(null);
    } catch (error) {
      console.error("Add Item Error:", error);
    }
  };

  // UPDATE LIST
  const handleEditList = async (listId) => {
    try {
      const response = await request(
        `/${listId}`,
        "Failed to update list",
        jsonOptions("PUT", { list_name: editListName.trim() })
      );
      const { list_name } = await response.json();

      updateList(listId, () => ({ list_name }));
      setEditingListId(null);
      setEditListName("");
    } catch (error) {
      console.error("Edit List Error:", error);
    }
  };

  // DELETE LIST
  const handleDeleteList = async (listId) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this list and all its items?"
      )
    )
      return;

    try {
      await request(`/${listId}`, "Failed to delete list", {
        method: "DELETE",
      });
      setLists((prev) => prev.filter((list) => list.id !== listId));
    } catch (error) {
      console.error("Delete List Error:", error);
    }
  };

  const toggleAddForm = (listId) => {
    setAddingListId(addingListId === listId ? null : listId);
    setEditingListId(null);
    setNewItemName("");
    setNewItemImage("");
  };

  const openEditForm = (list) => {
    setEditingListId(list.id);
    setEditListName(list.list_name);
    setAddingListId(null);
  };

  return (
    <div className="w-full min-h-screen p-5 flex flex-col items-center">
      <h1 className="font-extrabold text-5xl">My List</h1>

      {lists.map((list) => (
        <div key={list.id} className="flex flex-col mt-10 w-full">
          {/* LIST HEADER */}
          <div className="flex justify-between items-center w-full">
            <div className="flex gap-2 items-center">
              <h2 className="text-3xl text-orange-400 font-extrabold">
                {list.list_name}
              </h2>
              <Icon
                icon="ci:add-plus-circle"
                className={`${iconClass} hover:text-green-500`}
                onClick={() => toggleAddForm(list.id)}
              />
              <Icon
                icon="bitcoin-icons:edit-outline"
                className={`${iconClass} hover:text-blue-500`}
                onClick={() => openEditForm(list)}
              />
              <Icon
                icon="akar-icons:trash-can"
                className={`${iconClass} hover:text-red-500`}
                onClick={() => handleDeleteList(list.id)}
              />
            </div>

            <div
              onClick={() => navigate(`/list/${list.id}`)}
              className="flex gap-2 items-center cursor-pointer hover:text-orange-400 transition-colors"
            >
              <p className="text-lg font-semibold">View All</p>
              <Icon icon="akar-icons:arrow-right" className="text-2xl" />
            </div>
          </div>

          {/* ADD ITEM FORM */}
          {addingListId === list.id && (
            <div className="mt-4 p-4 bg-amber-50 rounded-xl flex flex-col gap-3 font-bold">
              <h3 className="font-extrabold text-orange-400">Add New Item</h3>
              <input
                type="text"
                placeholder="Item Name"
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                className={inputClass}
              />
              <input
                type="text"
                placeholder="Image URL (optional)"
                value={newItemImage}
                onChange={(e) => setNewItemImage(e.target.value)}
                className={inputClass}
              />
              <div className="flex gap-2">
                <button
                  onClick={() => handleAddItem(list.id)}
                  disabled={!newItemName.trim()}
                  className={`${saveClass} py-2`}
                >
                  Create Item
                </button>
                <button
                  onClick={() => setAddingListId(null)}
                  className={`${cancelClass} py-2`}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* EDIT LIST FORM */}
          {editingListId === list.id && (
            <div className="mt-4 p-4 bg-amber-50 rounded-xl flex gap-2 font-bold">
              <input
                type="text"
                value={editListName}
                onChange={(e) => setEditListName(e.target.value)}
                className={`${inputClass} flex-1`}
              />
              <button
                onClick={() => handleEditList(list.id)}
                disabled={!editListName.trim()}
                className={saveClass}
              >
                Save
              </button>
              <button
                onClick={() => setEditingListId(null)}
                className={cancelClass}
              >
                Cancel
              </button>
            </div>
          )}

          {/* LIST ITEMS */}
          <div className="w-full mt-5 flex gap-4 overflow-x-auto pb-4">
            {Array.isArray(list.items) && list.items.length > 0 ? (
              list.items.map((item) => (
                <div key={item.id} className="w-54 shrink-0">
                  <CardDash
                    id={item.id}
                    title={item.item_name}
                    image={item.image_url}
                    onUpdated={replaceItem}
                    onDeleted={removeItem}
                    onCompleted={replaceItem}
                  />
                </div>
              ))
            ) : (
              <p className="text-gray-400">No items yet.</p>
            )}
          </div>
        </div>
      ))}

      {/* ADD NEW LIST */}
      <button
        onClick={() => setShowNewList(true)}
        className="mt-10 bg-orange-400 text-white py-2 px-4 rounded-md hover:bg-orange-500 transition-colors flex font-bold items-center hover:shadow-lg"
      >
        Add New List
        <Icon icon="ci:add-plus-circle" className="text-2xl ml-2" />
      </button>

      {showNewList && (
        <NewList
          onCancel={() => setShowNewList(false)}
          onCreated={(newList) => {
            setLists((prev) => [...prev, newList]);
            setShowNewList(false);
          }}
        />
      )}
    </div>
  );
};