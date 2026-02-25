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
  const [userProfile, setUserProfile] = useState<ProfileType | null>(null);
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

  // Lấy thông tin profile của user hiện tại
  useEffect(() => {
    if (!user) return;
    
    const userProfileRef = doc(db, "profiles", user.uid);
    const unsubscribe = onSnapshot(userProfileRef, (doc) => {
      if (doc.exists()) {
        setUserProfile(doc.data() as ProfileType);
      }
    });
    
    return () => unsubscribe();
  }, [user]);

  // Lấy danh sách profiles khác
  useEffect(() => {
    if (!user) return;
    const profilesCol = collection(db, "profiles");
    const unsubscribe = onSnapshot(profilesCol, (snapshot) => {
      const allProfiles: ProfileType[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data() as ProfileType;
        if (data.id !== user.uid) allProfiles.push(data);
      });
      setProfiles(allProfiles);
    });
    return () => unsubscribe();
  }, [user]);

  const handleLike = async (targetId: string) => {
    if (!user) return;
    const userRef = doc(db, "profiles", user.uid);
    const targetRef = doc(db, "profiles", targetId);

    await updateDoc(userRef, {
      likes: arrayUnion(targetId),
    });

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

  if (!user) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      {/* Navbar */}
      <nav className="bg-white shadow-md px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 text-transparent bg-clip-text">
            Dating App
          </h1>
          
          {/* User info */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              {/* Avatar */}
              <div className="relative">
                {userProfile?.photoURL ? (
                  <img
                    src={userProfile.photoURL}
                    alt={userProfile.name}
                    className="w-10 h-10 rounded-full object-cover border-2 border-purple-400"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-400 to-pink-400 flex items-center justify-center text-white font-bold border-2 border-white">
                    {userProfile?.name?.charAt(0) || user.email?.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
              </div>
              
              {/* Name and email */}
              <div className="hidden md:block">
                <p className="font-semibold text-gray-800">
                  {userProfile?.name || "User"}
                </p>
                <p className="text-sm text-gray-500">{user.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => router.push("/profile")}
                className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
                <span className="hidden md:inline">Edit Profile</span>
              </button>
              <button
                onClick={logout}
                className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span className="hidden md:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-6 py-8">

        <h2 className="text-2xl font-semibold text-gray-800 mb-6">
          Discover People ({profiles.length})
        </h2>
        
        {profiles.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No other profiles yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {profiles.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition transform hover:-translate-y-1"
              >
                <div className="relative h-48 bg-gradient-to-r from-purple-400 to-pink-400">
                  <img
                    src={p.photoURL || "https://via.placeholder.com/300x200?text=No+Image"}
                    alt={p.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                
                <div className="p-5">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xl font-bold text-gray-800">
                      {p.name}, {p.age}
                    </h3>
                    <span className="px-3 py-1 bg-purple-100 text-purple-600 rounded-full text-sm">
                      {p.gender}
                    </span>
                  </div>
                  
                  <p className="text-gray-600 mb-4 line-clamp-3">{p.bio}</p>
                  
                  <button
                    onClick={() => handleLike(p.id)}
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition flex items-center justify-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
                    </svg>
                    Like
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}