import { Music, Trash2, Pencil } from "lucide-react";
import { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import { Button } from "../../components/ui/button";
import { useMusicStore } from "../../stores/useMusicStore";
import { Artist } from "../../types";
import EditArtistDialog from "./EditArtistDialog";
import { useTranslation } from "react-i18next";
import EmptyState from "@/components/EmptyState";
import PaginationControls from "@/components/PaginationControls";
import { useMediaQuery } from "@/hooks/useMediaQuery";

const ArtistsTable = ({ search = "" }: { search?: string }) => {
  const isMobile = useMediaQuery("(max-width: 1024px)");

  const { t } = useTranslation();
  const {
    paginatedArtists,
    isLoading,
    fetchPaginatedArtists,
    deleteArtist,
    artistsPage,
    artistsTotalPages,
  } = useMusicStore();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedArtist, setSelectedArtist] = useState<Artist | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  useEffect(() => {
    fetchPaginatedArtists(currentPage, 50, search);
  }, [fetchPaginatedArtists, currentPage, search]);

  const handlePageChange = (newPage: number) => {
    if (newPage > 0 && newPage <= artistsTotalPages) {
      setCurrentPage(newPage);
    }
  };

  const handleEditArtist = (artist: Artist) => {
    setSelectedArtist(artist);
    setIsEditDialogOpen(true);
  };

  const handleCloseEditDialog = () => {
    setIsEditDialogOpen(false);
    setSelectedArtist(null);
  };

  return (
    <div className="bg-[#1a1a1a] rounded-lg border border-[#2a2a2a] overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-zinc-800/50 border-zinc-700/50">
            <TableHead className="w-[50px] text-gray-300"></TableHead>
            <TableHead className="text-gray-300">
              {t("admin.artists.tableName")}
            </TableHead>
            <TableHead className={`text-gray-300 ${isMobile ? "hidden" : ""}`}>
              {t("admin.artists.tableAlbums")}
            </TableHead>
            <TableHead className="text-right text-gray-300">
              {t("admin.songs.tableActions")}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {!isLoading && paginatedArtists.length === 0 && (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={5} className="p-0">
                <EmptyState
                  search={search}
                  emptyText={t("admin.artists.tableNoArtists")}
                />
              </TableCell>
            </TableRow>
          )}
          {paginatedArtists.map((artist) => (
            <TableRow
              key={artist._id}
              className="hover:bg-zinc-800/50 border-zinc-700/50"
            >
              <TableCell>
                <img
                  src={artist.imageUrl}
                  alt={artist.name}
                  className="w-10 h-10 rounded object-cover min-w-10"
                />
              </TableCell>
              <TableCell className="font-medium max-w-40 sm:max-w-0 truncate">
                {artist.name}
              </TableCell>
              <TableCell className={` ${isMobile ? "hidden" : ""}`}>
                <span className="inline-flex items-center gap-1 text-zinc-400">
                  <Music className="h-4 w-4" />
                  {artist.albumCount ?? artist.albums?.length ?? 0}{" "}
                  {t("admin.artists.tableAlbums").toLowerCase()}
                </span>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex gap-2 justify-end">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEditArtist(artist)}
                    className="text-blue-400 hover:text-blue-300 hover:bg-blue-400/10"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteArtist(artist._id)}
                    className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <PaginationControls
        currentPage={artistsPage}
        totalPages={artistsTotalPages}
        onPageChange={handlePageChange}
      />

      <EditArtistDialog
        artist={selectedArtist}
        isOpen={isEditDialogOpen}
        onClose={handleCloseEditDialog}
      />
    </div>
  );
};

export default ArtistsTable;
