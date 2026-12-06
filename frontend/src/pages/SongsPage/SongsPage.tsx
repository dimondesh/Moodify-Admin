import { Music } from "lucide-react";
import SongsTable from "./SongsTable";
import AddSongDialog from "./AddSongDialog";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import SearchInput from "@/components/SearchInput";

const SongsPage = () => {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-white flex items-center gap-2 ">
          <Music className="size-5 hidden sm:block text-emerald-500" />
          {t("admin.songs.title")}
        </h2>
        <p className="text-gray-400 text-sm mt-1">
          {t("admin.songs.description")}
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          onSearch={setSearch}
          placeholder={t("admin.songs.searchPlaceholder")}
        />
        <div className="flex flex-wrap gap-2">
          <AddSongDialog />
        </div>
      </div>
      <SongsTable search={search} />
    </div>
  );
};

export default SongsPage;
