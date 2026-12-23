
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Globe,
  FileText,
  Pencil,
  X,
  Save,
  Loader2,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

interface ProfileEditorProps {
  user: {
    name: string;
    email: string;
    phone: string | null;
    location: string | null;
    headline: string | null;
    bio: string | null;
    linkedinUrl: string | null;
    websiteUrl: string | null;
  };
}

export default function ProfileEditor({ user }: ProfileEditorProps) {
  const router = useRouter();

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: user.name,
    phone: user.phone || "",
    location: user.location || "",
    headline: user.headline || "",
    bio: user.bio || "",
    linkedinUrl: user.linkedinUrl || "",
    websiteUrl: user.websiteUrl || "",
  });

  function handleChange(
    field: keyof typeof form,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function handleCancel() {
    setForm({
      name: user.name,
      phone: user.phone || "",
      location: user.location || "",
      headline: user.headline || "",
      bio: user.bio || "",
      linkedinUrl: user.linkedinUrl || "",
      websiteUrl: user.websiteUrl || "",
    });

    setEditing(false);
    setError("");
    setSuccess("");
  }

  async function handleSave() {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/candidate/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update profile.");
      }

      setSuccess("Your profile has been updated successfully.");
      setEditing(false);

      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred."
      );
    } finally {
      setLoading(false);
    }
  }

  const fields = [
    {
      key: "name" as const,
      label: "Full Name",
      icon: User,
      placeholder: "Your full name",
    },
    {
      key: "phone" as const,
      label: "Phone Number",
      icon: Phone,
      placeholder: "+216 XX XXX XXX",
    },
    {
      key: "location" as const,
      label: "Location",
      icon: MapPin,
      placeholder: "City, Country",
    },
    {
      key: "headline" as const,
      label: "Professional Headline",
      icon: Briefcase,
      placeholder: "e.g. Software Engineer | AI Enthusiast",
    },
    {
      key: "linkedinUrl" as const,
      label: "LinkedIn Profile",
      icon: Globe,
      placeholder: "https://linkedin.com/in/your-profile",
    },
    {
      key: "websiteUrl" as const,
      label: "Personal Website",
      icon: Globe,
      placeholder: "https://yourwebsite.com",
    },
  ];

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-xl font-bold">My Profile</h3>
          <p className="mt-1 text-sm text-slate-400">
            Manage your personal and professional information.
          </p>
        </div>

        {!editing && (
          <button
            type="button"
            onClick={() => {
              setSuccess("");
              setError("");
              setEditing(true);
            }}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 hover:bg-blue-500 transition"
          >
            <Pencil size={16} />
            Edit Profile
          </button>
        )}
      </div>

      {success && (
        <div className="mb-5 flex items-center gap-2 rounded-lg border border-green-800 bg-green-950/40 p-3 text-sm text-green-400">
          <CheckCircle size={18} />
          {success}
        </div>
      )}

      {error && (
        <div className="mb-5 flex items-center gap-2 rounded-lg border border-red-800 bg-red-950/40 p-3 text-sm text-red-400">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {fields.map((field) => {
          const Icon = field.icon;

          return (
            <div key={field.key}>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                {field.label}
              </label>

              <div className="relative">
                <Icon
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  type="text"
                  value={form[field.key]}
                  onChange={(e) =>
                    handleChange(field.key, e.target.value)
                  }
                  disabled={!editing || loading}
                  placeholder={field.placeholder}
                  maxLength={
                    field.key === "name" ? 100 :
                    field.key === "phone" ? 30 :
                    field.key === "location" ? 100 :
                    field.key === "headline" ? 150 : 300
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 py-3 pl-10 pr-3 text-white outline-none transition focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-70"
                />
              </div>
            </div>
          );
        })}

        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-medium text-slate-300">
            Email Address
          </label>

          <div className="relative">
            <Mail
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              type="email"
              value={user.email}
              disabled
              className="w-full rounded-lg border border-slate-700 bg-slate-950 py-3 pl-10 pr-3 text-slate-400"
            />
          </div>

          <p className="mt-1 text-xs text-slate-500">
            Email address cannot be changed here.
          </p>
        </div>

        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-medium text-slate-300">
            Professional Biography
          </label>

          <div className="relative">
            <FileText
              size={17}
              className="absolute left-3 top-4 text-slate-500"
            />

            <textarea
              value={form.bio}
              onChange={(e) => handleChange("bio", e.target.value)}
              disabled={!editing || loading}
              placeholder="Tell recruiters about your experience, skills and professional goals..."
              rows={5}
              maxLength={1000}
              className="w-full resize-y rounded-lg border border-slate-700 bg-slate-950 py-3 pl-10 pr-3 text-white outline-none transition focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-70"
            />
          </div>

          {editing && (
            <p className="mt-1 text-right text-xs text-slate-500">
              {form.bio.length}/1000 characters
            </p>
          )}
        </div>
      </div>

      {editing && (
        <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-slate-800 pt-5">
          <button
            type="button"
            onClick={handleCancel}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-700 px-5 py-2.5 text-slate-300 hover:bg-slate-800 disabled:opacity-50"
          >
            <X size={17} />
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={loading || !form.name.trim()}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 font-medium hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save size={17} />
                Save Changes
              </>
            )}
          </button>
        </div>
      )}
    </section>
  );
}
