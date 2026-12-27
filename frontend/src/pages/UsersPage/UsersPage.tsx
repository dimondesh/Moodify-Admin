import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Activity,
  Ban,
  LockOpen,
  Trash2,
  UserPlus,
  UserRound,
} from "lucide-react";
import toast from "react-hot-toast";
import SearchInput from "@/components/SearchInput";
import EmptyState from "@/components/EmptyState";
import PaginationControls from "@/components/PaginationControls";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { axiosInstance } from "@/lib/axios";
import StatsCard from "../StatusPage/StatsCard";
import UserActionDialog, { type UserAction } from "./UserActionDialog";

export type AdminUser = {
  _id: string;
  fullName?: string;
  email: string;
  role: "user" | "admin";
  imageUrl: string | null;
  createdAt: string;
  lastActiveAt: string | null;
  blockedAt: string | null;
  plays: number;
  likes: number;
  playlists: number;
};

type UserStats = {
  total: number;
  new7: number;
  new30: number;
  active7: number;
  active30: number;
  blocked: number;
};

const UsersPage = () => {
  const { t, i18n } = useTranslation();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [action, setAction] = useState<UserAction | null>(null);
  const [version, setVersion] = useState(0);

  const handleSearch = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

  useEffect(() => {
    // A slow answer to an earlier search must not replace a newer one.
    let stale = false;
    setIsLoading(true);
    axiosInstance
      .get("/admin/users/paginated", {
        params: { page, limit: 50, ...(search ? { q: search } : {}) },
      })
      .then(({ data }) => {
        if (stale) return;
        setUsers(data.users);
        setTotalPages(data.totalPages);
        // The last row of the last page was deleted.
        if (page > 1 && data.users.length === 0) setPage(page - 1);
      })
      .catch(() => !stale && toast.error(t("admin.users.loadFailed")))
      .finally(() => !stale && setIsLoading(false));
    return () => {
      stale = true;
    };
  }, [page, search, version, t]);

  useEffect(() => {
    axiosInstance
      .get("/admin/users/stats")
      .then(({ data }) => setStats(data))
      .catch(() => setStats(null));
  }, [version]);

  const formatDate = (value: string | null) =>
    value ? new Date(value).toLocaleDateString(i18n.language) : "—";

  const cards = [
    {
      icon: UserRound,
      label: t("admin.users.total"),
      value: stats?.total,
      bgColor: "bg-sky-500/10",
      iconColor: "text-sky-500",
    },
    {
      icon: UserPlus,
      label: t("admin.users.new"),
      value: stats && `${stats.new7} / ${stats.new30}`,
      bgColor: "bg-emerald-500/10",
      iconColor: "text-emerald-500",
    },
    {
      icon: Activity,
      label: t("admin.users.active"),
      value: stats && `${stats.active7} / ${stats.active30}`,
      bgColor: "bg-violet-500/10",
      iconColor: "text-violet-500",
    },
    {
      icon: Ban,
      label: t("admin.users.blocked"),
      value: stats?.blocked,
      bgColor: "bg-red-500/10",
      iconColor: "text-red-500",
    },
  ];

  // Narrow screens keep the name and the buttons; the numbers need room.
  const wide = "hidden lg:table-cell text-zinc-400";

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-white flex items-center gap-2">
          <UserRound className="h-5 w-5 hidden sm:block text-sky-500" />
          {t("admin.users.title")}
        </h2>
        <p className="text-gray-400 text-sm mt-1">
          {t("admin.users.description")}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(({ value, ...card }) => (
          <StatsCard key={card.label} {...card} value={String(value ?? "—")} />
        ))}
      </div>

      <SearchInput
        onSearch={handleSearch}
        placeholder={t("admin.users.searchPlaceholder")}
      />

      <div className="bg-[#1a1a1a] rounded-lg border border-[#2a2a2a] overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-zinc-800/50 border-zinc-700/50">
              <TableHead className="w-[50px]"></TableHead>
              <TableHead className="text-gray-300">
                {t("admin.users.tableUser")}
              </TableHead>
              <TableHead className={wide}>
                {t("admin.users.tableRegistered")}
              </TableHead>
              <TableHead className={wide}>
                {t("admin.users.tableLastActive")}
              </TableHead>
              <TableHead className={wide}>
                {t("admin.users.tablePlays")}
              </TableHead>
              <TableHead className={wide}>
                {t("admin.users.tableLikes")}
              </TableHead>
              <TableHead className={wide}>
                {t("admin.users.tablePlaylists")}
              </TableHead>
              <TableHead className="text-right text-gray-300">
                {t("admin.songs.tableActions")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!isLoading && users.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={8} className="p-0">
                  <EmptyState
                    search={search}
                    emptyText={t("admin.users.tableEmpty")}
                  />
                </TableCell>
              </TableRow>
            )}
            {users.map((user) => (
              <TableRow
                key={user._id}
                className="hover:bg-zinc-800/50 border-zinc-700/50"
              >
                <TableCell>
                  {user.imageUrl ? (
                    <img
                      src={user.imageUrl}
                      alt=""
                      className="w-10 h-10 rounded-full object-cover min-w-10"
                    />
                  ) : (
                    <div className="flex w-10 h-10 min-w-10 items-center justify-center rounded-full bg-zinc-800 text-zinc-400">
                      {(user.fullName || user.email)[0].toUpperCase()}
                    </div>
                  )}
                </TableCell>
                <TableCell className="max-w-40 sm:max-w-64">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-medium">
                      {user.fullName || "—"}
                    </span>
                    {user.role === "admin" && (
                      <Badge variant="secondary">{t("admin.users.admin")}</Badge>
                    )}
                    {user.blockedAt && (
                      <Badge variant="destructive">
                        {t("admin.users.isBlocked")}
                      </Badge>
                    )}
                  </div>
                  <div className="truncate text-sm text-zinc-500">
                    {user.email}
                  </div>
                </TableCell>
                <TableCell className={wide}>
                  {formatDate(user.createdAt)}
                </TableCell>
                <TableCell className={wide}>
                  {formatDate(user.lastActiveAt)}
                </TableCell>
                <TableCell className={wide}>{user.plays}</TableCell>
                <TableCell className={wide}>{user.likes}</TableCell>
                <TableCell className={wide}>{user.playlists}</TableCell>
                <TableCell className="text-right">
                  {user.role !== "admin" && (
                    <div className="flex gap-2 justify-end">
                      <Button
                        variant="ghost"
                        size="sm"
                        title={t(
                          user.blockedAt
                            ? "admin.users.unblock"
                            : "admin.users.block",
                        )}
                        onClick={() =>
                          setAction({
                            type: user.blockedAt ? "unblock" : "block",
                            user,
                          })
                        }
                        className="text-amber-400 hover:text-amber-300 hover:bg-amber-400/10"
                      >
                        {user.blockedAt ? (
                          <LockOpen className="h-4 w-4" />
                        ) : (
                          <Ban className="h-4 w-4" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        title={t("admin.users.delete")}
                        onClick={() => setAction({ type: "delete", user })}
                        className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <PaginationControls
          currentPage={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      </div>

      <UserActionDialog
        action={action}
        onClose={() => setAction(null)}
        onDone={() => setVersion((v) => v + 1)}
      />
    </div>
  );
};

export default UsersPage;
