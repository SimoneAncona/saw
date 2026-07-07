import { useState, useRef, useEffect, useCallback } from "react";
import { PageLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  FilesIcon,
  TrashIcon,
  DownloadSimpleIcon,
  FileIcon,
} from "@phosphor-icons/react";
import {
  useGetDocumentsApiDocumentGet,
  useGetDocumentApiDocumentDocumentIdGet,
  useDeleteDocumentApiDocumentDocumentIdDelete,
  useUploadDocumentApiDocumentPost,
} from "@/api/orval/api";
import { formatBytes } from "@/lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type { DocumentResponse } from "@/api/orval/schemas";

export default function DocumentsPage() {
  const [search, setSearch] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const { data: documents, refetch: refetchDocuments } =
    useGetDocumentsApiDocumentGet();
  const { mutateAsync: download } = useGetDocumentApiDocumentDocumentIdGet();
  const { mutateAsync: deleteDoc } =
    useDeleteDocumentApiDocumentDocumentIdDelete();

  const { mutateAsync: uploadDoc } = useUploadDocumentApiDocumentPost();
  const filteredDocuments = (documents?.data ?? []).filter((d) =>
    d.filename.toLowerCase().includes(search.toLowerCase()),
  );

  const handleFiles = useCallback(
    (files: File[]) => {
      if (!files || files.length === 0) return;
      const singleFile = files[0];
      uploadDoc({ data: { file: singleFile, project_id: null } }).then(() => {
        refetchDocuments();
      });
    },
    [refetchDocuments, uploadDoc],
  );

  // @ts-expect-error no type for file drag event
  const handleFileChange = (e) => {
    handleFiles(e.target.files);
  };

  useEffect(() => {
    // @ts-expect-error no type for file drag event
    const handleDragOver = (e) => {
      e.preventDefault();
      setIsDragging(true);
    };

    // @ts-expect-error no type for file drag event
    const handleDragLeave = (e) => {
      e.preventDefault();
      if (e.clientX === 0 && e.clientY === 0) {
        setIsDragging(false);
      }
    };

    // @ts-expect-error no type for file drag event
    const handleDrop = (e) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files) {
        handleFiles(e.dataTransfer.files);
      }
    };

    window.addEventListener("dragover", handleDragOver);
    window.addEventListener("dragleave", handleDragLeave);
    window.addEventListener("drop", handleDrop);

    return () => {
      window.removeEventListener("dragover", handleDragOver);
      window.removeEventListener("dragleave", handleDragLeave);
      window.removeEventListener("drop", handleDrop);
    };
  }, [handleFiles]);

  return (
    <PageLayout
      title="Documents"
      description={`${documents?.total || 0} documents`}
      actions={
        <>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
          />
          <Button
            size="sm"
            className="gap-2"
            // @ts-expect-error current type never for some reason
            onClick={() => fileInputRef.current?.click()}
          >
            <PlusIcon size={14} weight="bold" />
            Upload
          </Button>
        </>
      }
    >
      <div className="space-y-4 relative">
        {isDragging && (
          <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center border-2 border-dashed border-primary m-4 rounded-xl">
            <FilesIcon size={48} className="text-primary animate-bounce mb-4" />
            <p className="text-lg font-medium">Drop a file here to upload</p>
          </div>
        )}

        <div className="relative">
          <MagnifyingGlassIcon
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            placeholder="Search documents..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9  text-sm"
          />
        </div>

        {documents?.total === 0 ? (
          <div className="py-20 text-center">
            <FilesIcon
              size={40}
              className="mx-auto text-muted-foreground/40 mb-3"
            />
            <p className="text-sm text-muted-foreground">No documents found</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredDocuments.map((doc: DocumentResponse) => {
              return (
                <div className="group flex items-center gap-4 p-4 rounded-lg border bg-card hover:border-foreground/20 transition-all">
                  <div className="size-10 rounded-md border bg-muted flex flex-col items-center justify-center shrink-0 gap-0.5">
                    <FileIcon size={14} className="text-muted-foreground" />
                    <span className="text-[9px]  text-muted-foreground leading-none">
                      {doc.filename.split(".").pop()?.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">
                      {doc.filename}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-muted-foreground">
                        {formatBytes(doc.size)}
                      </span>
                      {doc.project && (
                        <>
                          <span className="text-muted-foreground/40 text-xs">
                            ·
                          </span>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <span
                              className="size-2 rounded-full inline-block"
                              style={{ backgroundColor: doc.project.color }}
                            />
                            {doc.project.name}
                          </span>
                        </>
                      )}
                      {doc.updatedAt && (
                        <>
                          <span className="text-muted-foreground/40 text-xs">
                            ·
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(doc.updatedAt).toLocaleDateString(
                              "en-GB",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              },
                            )}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8"
                      onClick={async () => {
                        const response = await download({ documentId: doc.id });
                        const url = window.URL.createObjectURL(response);
                        const link = document.createElement("a");

                        link.href = url;
                        link.setAttribute(
                          "download",
                          doc.filename || `document-${doc.id}`,
                        );
                        document.body.appendChild(link);
                        link.click();

                        link.parentNode!.removeChild(link);
                        window.URL.revokeObjectURL(url);
                      }}
                    >
                      <DownloadSimpleIcon size={14} />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8 text-destructive hover:text-destructive"
                        >
                          <TrashIcon size={14} />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Are you absolutely sure?
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => {
                              deleteDoc({ documentId: doc.id }).then(() => {
                                refetchDocuments();
                              });
                            }}
                          >
                            Continue
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </PageLayout>
  );
}
