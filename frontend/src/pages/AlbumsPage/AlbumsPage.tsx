import { Library } from "lucide-react";
import AddAlbumDialog from "./AddAlbumDialog";
import AddAlbumFromSpotifyDialog from "./AddAlbumFromSpotifyDialog";

import AlbumsTable from "./AlbumsTable";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import SearchInput from "@/components/SearchInput";

const AlbumsPage = () => {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white flex items-center gap-2">
            <Library className="h-5 w-5 hidden sm:block text-violet-500" />
            {t("admin.albums.title")}
          </h2>
          <p className="text-gray-400 text-sm mt-1">
            {t("admin.albums.description")}
          </p>
        </div>
        <div className="flex gap-2">
          <AddAlbumDialog />
          <AddAlbumFromSpotifyDialog />
        </div>
      </div>
      <SearchInput
        onSearch={setSearch}
        placeholder={t("admin.albums.searchPlaceholder")}
      />
      <AlbumsTable search={search} />
    </div>
  );
};
export default AlbumsPage;
