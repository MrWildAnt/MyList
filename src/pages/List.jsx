import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Card } from "../content/Card";

export const List = () => {
  const { id } = useParams();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchItems = async () => {
      try {
        setLoading(true);

        const response = await fetch(
          `http://localhost:5000/api/lists/${id}/items`,
        );

        if (!response.ok) throw new Error("Failed to fetch items");

        const data = await response.json();
        setItems(data);
      } catch (error) {
        console.error("Fetch Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchItems();
  }, [id]);

  if (loading) return <p>Loading items...</p>;

  return (
    <div className="columns-2 md:columns-3 lg:columns-4 gap-4">
      {items.map((item) => (
        <div key={item.id} className="mb-4 break-inside-avoid">
          <Card
            id={item.id}
            title={item.item_name}
            image={item.image_url}
            isCompleted={item.is_completed}
            onDeleted={(deletedId) => {
              setItems((prev) => prev.filter((item) => item.id !== deletedId));
            }}
            onUpdated={(updatedItem) => {
              setItems((prev) =>
                prev.map((oldItem) =>
                  oldItem.id === updatedItem.id ? updatedItem : oldItem,
                ),
              );
            }}
          />
        </div>
      ))}
    </div>
  );
};
