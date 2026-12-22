"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff, KeyRound, Loader2, Plus, Shield, Trash2, User, X } from "lucide-react";
import { INITIAL_USERS, type AdminUserItem } from "./AdminState";
import { cn } from "@frontend/lib/utils";

export function UsersView({ onNotify }: { onNotify: (msg: string) => void }) {
  const [users, setUsers] = useState<AdminUserItem[]>(INITIAL_USERS);
  const [liveMode, setLiveMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Add user form state (only non-admin Editor users can be created)
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Change Admin Password modal state
  const [pwModalOpen, setPwModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [pwSubmitting, setPwSubmitting] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);

  const resetPwForm = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowCurrentPw(false);
    setShowNewPw(false);
    setPwError(null);
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwError(null);

    if (newPassword.length < 8) {
      setPwError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError("New password and confirm password do not match.");
      return;
    }

    setPwSubmitting(true);
    try {
      if (liveMode) {
        const res = await fetch("/api/admin/auth/change-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ currentPassword, newPassword }),
        });
        const json = await res.json();
        if (!res.ok) {
          setPwError(json.error || "Could not update password.");
          return;
        }
      }
      onNotify("Admin password updated successfully");
      resetPwForm();
      setPwModalOpen(false);
    } catch {
      setPwError("Network error while updating password.");
    } finally {
      setPwSubmitting(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/admin/users")
      .then(async (res) => {
        if (!res.ok) return;
        const data = await res.json();
        if (active && Array.isArray(data.users)) {
          setUsers(data.users);
          setLiveMode(true);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const resetForm = () => {
    setName("");
    setEmail("");
    setPassword("");
    setShowPassword(false);
    setFormError(null);
  };

  const handleAddUser = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (password.length < 8) {
      setFormError("Password must be at least 8 characters.");
      return;
    }

    setSubmitting(true);
    try {
      if (liveMode) {
        const res = await fetch("/api/admin/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            email: trimmedEmail,
            password,
            role: "editor",
            isActive: true,
          }),
        });
        const json = await res.json();
        if (!res.ok) {
          setFormError(json.error || "Could not create user.");
          return;
        }
        setUsers((prev) => [json.user, ...prev]);
      } else {
        if (users.some((u) => u.email.toLowerCase() === trimmedEmail)) {
          setFormError("A user with this email already exists.");
          return;
        }
        setUsers((prev) => [
          {
            id: `u-${Date.now()}`,
            name: name.trim(),
            email: trimmedEmail,
            role: "editor",
            isActive: true,
          },
          ...prev,
        ]);
      }

      onNotify(`Added ${name.trim()} (Editor)`);
      resetForm();
      setModalOpen(false);
    } catch {
      setFormError("Network error while adding user.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (user: AdminUserItem) => {
    const nextActive = !user.isActive;
    if (liveMode) {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextActive }),
      });
      if (!res.ok) {
        onNotify("Failed to update user status");
        return;
      }
    }
    setUsers((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, isActive: nextActive } : u)),
    );
    onNotify(`${user.name} is now ${nextActive ? "Active" : "Disabled"}`);
  };

  const handleDelete = async (user: AdminUserItem) => {
    if (liveMode) {
      const res = await fetch(`/api/admin/users/${user.id}`, { method: "DELETE" });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        onNotify(json.error || "Could not delete user");
        setConfirmDeleteId(null);
        return;
      }
    }
    setUsers((prev) => prev.filter((u) => u.id !== user.id));
    setConfirmDeleteId(null);
    onNotify(`Deleted ${user.name}`);
  };

  const initials = (fullName: string) =>
    fullName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("");

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2.5 rounded-2xl border border-[#1e2949] bg-[#0b1129] p-14 text-xs text-[#94a3b8]">
        <Loader2 className="h-4 w-4 animate-spin text-[#22d3ee]" />
        <span>Loading Users...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Users</h1>
          <p className="mt-1 text-sm text-[#94a3b8]">
            Manage Admin and Editor accounts with access to Mystical Admin.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setModalOpen(true);
          }}
          className="btn-primary inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white sm:w-auto sm:py-2"
        >
          <Plus className="h-3.5 w-3.5" />
          Add User
        </button>
      </div>

      {/* Users List */}
      <div className="overflow-hidden rounded-2xl border border-[#1e2949] bg-[#0b1129]">
        <div className="divide-y divide-[#1e2949]">
          {users.map((u) => (
            <div
              key={u.id}
              className="flex flex-col gap-3.5 px-4 py-4 transition hover:bg-[#0f162e]/60 sm:flex-row sm:items-center sm:justify-between sm:px-5"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <div
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                    u.role === "admin"
                      ? "bg-[#22d3ee]/15 text-[#22d3ee]"
                      : "bg-[#131d41] text-[#cbd5e1]",
                  )}
                >
                  {initials(u.name)}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 border-t border-[#1e2949]/60 pt-3 sm:border-t-0 sm:pt-0">
                    <p className="truncate text-sm font-semibold text-white">{u.name}</p>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold capitalize",
                        u.role === "admin"
                          ? "bg-[#22d3ee]/15 text-[#22d3ee]"
                          : "bg-[#1e2949] text-[#cbd5e1]",
                      )}
                    >
                      {u.role === "admin" ? (
                        <Shield className="h-2.5 w-2.5" />
                      ) : (
                        <User className="h-2.5 w-2.5" />
                      )}
                      {u.role}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-[#94a3b8]">{u.email}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-[#1e2949]/60 pt-3 sm:border-t-0 sm:pt-0">
                {u.role === "admin" ? (
                  <>
                    <span className="rounded-full border border-[#22d3ee]/30 bg-[#22d3ee]/10 px-3 py-1 text-[11px] font-medium text-[#22d3ee]">
                      Protected Admin
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        resetPwForm();
                        setPwModalOpen(true);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#314170] bg-[#060a1b] px-3 py-1.5 text-[11px] font-medium text-[#cbd5e1] transition hover:border-[#22d3ee] hover:text-white"
                    >
                      <KeyRound className="h-3.5 w-3.5 text-[#22d3ee]" />
                      Change Password
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => handleToggleActive(u)}
                      className={cn(
                        "cursor-pointer rounded-full border px-3 py-1 text-[11px] font-medium transition",
                        u.isActive
                          ? "border-[#10b981]/40 bg-[#10b981]/10 text-[#34d399] hover:bg-[#10b981]/20"
                          : "border-[#1e2949] bg-[#060a1b] text-[#94a3b8] hover:text-white",
                      )}
                    >
                      {u.isActive ? "Active" : "Disabled"}
                    </button>

                    {confirmDeleteId === u.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDelete(u)}
                          className="cursor-pointer rounded-lg bg-[#f43f5e] px-2.5 py-1 text-[11px] font-semibold text-white hover:brightness-110"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="cursor-pointer rounded-lg border border-[#1e2949] bg-[#060a1b] px-2.5 py-1 text-[11px] text-[#94a3b8] hover:text-white"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        aria-label={`Delete ${u.name}`}
                        onClick={() => setConfirmDeleteId(u.id)}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#1e2949] bg-[#060a1b] text-[#94a3b8] transition hover:border-[#f43f5e]/50 hover:text-[#fda4af]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Change Admin Password Modal */}
      {pwModalOpen && (
        <div
          onClick={() => setPwModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#314170] bg-[#0b1129] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#1e2949] px-5 py-3.5">
              <p className="text-sm font-semibold text-white">Change Admin Password</p>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setPwModalOpen(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#1e2949] bg-[#060a1b] text-[#cbd5e1] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleChangePassword} autoComplete="off" className="space-y-4 p-5">
              {pwError && (
                <div className="rounded-xl border border-[#f43f5e]/40 bg-[#f43f5e]/10 px-3.5 py-2 text-xs text-[#fda4af]">
                  {pwError}
                </div>
              )}

              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-[#94a3b8]">Current Password</span>
                <div className="relative">
                  <input
                    required
                    type={showCurrentPw ? "text" : "password"}
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="h-10 w-full rounded-xl border border-[#1e2949] bg-[#060a1b] pl-3.5 pr-10 text-sm text-white placeholder:text-[#64748b] focus:border-[#22d3ee] focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label={showCurrentPw ? "Hide password" : "Show password"}
                    onClick={() => setShowCurrentPw((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#64748b] hover:text-white"
                  >
                    {showCurrentPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-[#94a3b8]">New Password (min 8 characters)</span>
                <div className="relative">
                  <input
                    required
                    minLength={8}
                    type={showNewPw ? "text" : "password"}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="h-10 w-full rounded-xl border border-[#1e2949] bg-[#060a1b] pl-3.5 pr-10 text-sm text-white placeholder:text-[#64748b] focus:border-[#22d3ee] focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label={showNewPw ? "Hide password" : "Show password"}
                    onClick={() => setShowNewPw((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#64748b] hover:text-white"
                  >
                    {showNewPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-[#94a3b8]">Confirm New Password</span>
                <input
                  required
                  minLength={8}
                  type={showNewPw ? "text" : "password"}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-sm text-white placeholder:text-[#64748b] focus:border-[#22d3ee] focus:outline-none"
                />
              </label>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPwModalOpen(false)}
                  className="cursor-pointer rounded-xl border border-[#1e2949] bg-[#060a1b] px-4 py-2 text-xs font-medium text-[#cbd5e1] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pwSubmitting}
                  className="btn-primary cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
                >
                  {pwSubmitting ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {modalOpen && (
        <div
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#314170] bg-[#0b1129] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#1e2949] px-5 py-3.5">
              <p className="text-sm font-semibold text-white">Add New User</p>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setModalOpen(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#1e2949] bg-[#060a1b] text-[#cbd5e1] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddUser} className="space-y-4 p-5">
              {formError && (
                <div className="rounded-xl border border-[#f43f5e]/40 bg-[#f43f5e]/10 px-3.5 py-2 text-xs text-[#fda4af]">
                  {formError}
                </div>
              )}

              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-[#94a3b8]">Full Name</span>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Riya Sharma"
                  className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-sm text-white placeholder:text-[#64748b] focus:border-[#22d3ee] focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-[#94a3b8]">Email</span>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@mysticalproductions.com"
                  className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-sm text-white placeholder:text-[#64748b] focus:border-[#22d3ee] focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-[#94a3b8]">Password (min 8 characters)</span>
                <div className="relative">
                  <input
                    required
                    minLength={8}
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a strong password"
                    className="h-10 w-full rounded-xl border border-[#1e2949] bg-[#060a1b] pl-3.5 pr-10 text-sm text-white placeholder:text-[#64748b] focus:border-[#22d3ee] focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#64748b] hover:text-white"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </label>

              <div className="rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 py-2.5">
                <p className="text-[11px] font-medium text-[#22d3ee]">Role: Editor (User)</p>
                <p className="mt-0.5 text-[11px] text-[#94a3b8]">
                  New accounts are created as Editors who can draft changes for Admin approval.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="cursor-pointer rounded-xl border border-[#1e2949] bg-[#060a1b] px-4 py-2 text-xs font-medium text-[#cbd5e1] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
                >
                  {submitting ? "Adding..." : "Add User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
