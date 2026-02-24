"use client";
import { useEffect, useState } from "react";
import { auth, db } from "../../lib/firebase";
import { collection, getDocs, doc, updateDoc, arrayUnion } from "firebase/firestore";

export default function Profiles() {
  const [profiles, setProfiles] = useState<any[]>([]);

  useEffect(() => {
    const fetchProfiles = async () => {
      const querySnapshot = await getDocs(collection(db, "profiles"));
      const list: any[] = [];
      querySnapshot.forEach((doc) => list.push(doc.data()));
      setProfiles(list);
    };
    fetchProfiles();
  }, []);

  const likeUser = async (targetId: string) => {
    const user = auth.currentUser;
    if (!user) return alert("Login first");

    await updateDoc(doc(db, "profiles", user.uid), {
      likes: arrayUnion(targetId),
    });

    alert("Liked!");
  };

  return (
    <div className="p-6 grid grid-cols-3 gap-4">
      {profiles.map((p) => (
        <div key={p.id} className="border p-4 rounded">
          {p.photoURL && (
            <img src={p.photoURL} className="w-32 h-32 object-cover rounded-full" />
          )}
          <h3 className="font-bold">{p.name}</h3>
          <p>{p.age} - {p.gender}</p>
          <p>{p.bio}</p>

          <button
            onClick={() => likeUser(p.id)}
            className="bg-pink-500 text-white px-3 py-1 mt-2 rounded"
          >
            Like
          </button>
        </div>
      ))}
    </div>
  );
}