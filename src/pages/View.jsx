import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { List } from "./List";

export const View = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [listTitle, setListTitle] = useState("");

  useEffect(() => {
    const fetchList = async () => {
      try {
        const response = await fetch(
          `http://localhost:5000/api/lists/${id}`
        );

        if (!response.ok) throw new Error("Failed to fetch list");

        const data = await response.json();
        setListTitle(data.list_name);
      } catch (error) {
        console.error("Fetch List Error:", error);
      }
    };

    fetchList();
  }, [id]);

  return (
    <div className="w-full min-h-screen p-5 flex flex-col items-center gap-10 relative">
      <Icon
        icon="akar-icons:arrow-left"
        className="text-3xl font-bold cursor-pointer absolute top-5 left-5"
        onClick={() => navigate(-1)}
      />

      <h1 className="text-4xl font-extrabold">
        {listTitle || "Loading..."}
      </h1>

      <List />
    </div>
  );
};