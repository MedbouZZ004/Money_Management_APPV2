import { useEffect, useState } from "react";
import api from "../services/api";
import type { ProfileResponse } from "../types";
import { User, Mail } from "lucide-react";
import { useAuth } from "../services/authContext";

export default function Profile() {
  const { email } = useAuth();
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (email) {
      api
        .get<ProfileResponse>(`/profiles/${email}`)
        .then((res) => setProfile(res.data))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [email]);

  if (loading)
    return <div className="flex items-center justify-center h-64 text-slate-400">Loading...</div>;

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">Profile</h1>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 text-center">
        <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <User size={36} className="text-indigo-600" />
        </div>
        <h2 className="text-xl font-bold text-slate-800">
          {profile?.fullName || "User"}
        </h2>
        <div className="flex items-center justify-center gap-2 mt-2 text-slate-500">
          <Mail size={16} />
          <span>{profile?.email || email}</span>
        </div>
        <p className="text-xs text-slate-400 mt-1">
          ID: {profile?.id}
        </p>
      </div>
    </div>
  );
}
