"use client";
import { useEffect, useState } from "react";
import { auth, db } from "../../lib/firebase";
import { useRouter } from "next/navigation";
import { collection, doc, getDocs, updateDoc, arrayUnion, onSnapshot } from "firebase/firestore";

type ProfileType = {
  id: string;
  name: string;
  age: number;
  gender: string;
  bio: string;
  email: string;
  photoURL: string;
  likes: string[];
};

export default function Dashboard() {
  const [user, setUser] = useState<any>(null);
  const [profiles, setProfiles] = useState<ProfileType[]>([]);
  const router = useRouter();

  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged((currentUser) => {
      if (!currentUser) {
        router.push("/login");
      } else {
        setUser(currentUser);
      }
    });
    return () => unsubscribeAuth();
  }, [router]);

  // Lấy danh sách profile realtime
  useEffect(() => {
    if (!user) return;
    const profilesCol = collection(db, "profiles");
    const unsubscribe = onSnapshot(profilesCol, (snapshot) => {
      const allProfiles: ProfileType[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data() as ProfileType;
        if (data.id !== user.uid) allProfiles.push(data); // bỏ user hiện tại
      });
      setProfiles(allProfiles);
    });
    return () => unsubscribe();
  }, [user]);

  // Like profile
  const handleLike = async (targetId: string) => {
    if (!user) return;
    const userRef = doc(db, "profiles", user.uid);
    const targetRef = doc(db, "profiles", targetId);

    // Add targetId vào likes của user
    await updateDoc(userRef, {
      likes: arrayUnion(targetId),
    });

    // Check match
    const targetSnap = await getDocs(collection(db, "profiles"));
    const targetDoc = await doc(db, "profiles", targetId).get();
    const targetData = (await targetRef.get()).data() as ProfileType;
    if (targetData.likes.includes(user.uid)) {
      alert(`🎉 It's a Match with ${targetData.name}!`);
    }
  };

  const logout = async () => {
    await auth.signOut();
    router.push("/login");
  };

  if (!user) return <p className="p-4">Loading...</p>;

  return (
    <div className="flex h-screen">
      {/* Navbar bên trái */}
      <div className="w-64 bg-purple-100 p-6 flex flex-col gap-4">
        <h2 className="text-xl font-bold mb-4">{user.email}</h2>
        <button
          onClick={() => router.push("/profile")}
          className="bg-purple-500 text-white px-4 py-2 rounded"
        >
          Create / Edit Profile
        </button>
        <button
          onClick={logout}
          className="bg-gray-500 text-white px-4 py-2 rounded mt-auto"
        >
          Logout
        </button>
      </div>

      {/* Bên phải: danh sách profile */}
      <div className="flex-1 p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {profiles.map((p) => (
          <div key={p.id} className="border rounded-xl p-4 flex flex-col items-center gap-2 shadow hover:shadow-lg transition">
            <img
              src={p.photoURL || "/placeholder.png"}
              alt={p.name}
              className="w-32 h-32 object-cover rounded-full"
            />
            <h3 className="font-bold text-lg">{p.name}, {p.age}</h3>
            <p className="text-sm text-gray-600">{p.bio}</p>
            <button
              onClick={() => handleLike(p.id)}
              className="bg-pink-500 text-white px-4 py-2 rounded mt-2"
            >
              Like
            </button>
          </div>
        ))}
        {profiles.length === 0 && <p>No other profiles yet.</p>}
      </div>
    </div>
  );
}