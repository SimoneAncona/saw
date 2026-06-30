import { useState } from "react";
import { PageLayout } from "@/components/layout";
import { MOCK_DOCUMENTS, formatBytes } from "@/lib/mock";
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
import type { DocumentResponse } from "@/api/orval/schemas/documentResponse.zod";

export default function DocumentsPage() {
  const [search, setSearch] = useState("");
  const documents = MOCK_DOCUMENTS.filter((d) =>
    d.filename.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <PageLayout
      title="Documents"
      description={`${MOCK_DOCUMENTS.length} documents`}
      actions={
        <Button size="sm" className="gap-2">
          <PlusIcon size={14} weight="bold" />
          Upload
        </Button>
      }
    >
      <div className="space-y-4">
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

        {documents.length === 0 ? (
          <div className="py-20 text-center">
            <FilesIcon
              size={40}
              className="mx-auto text-muted-foreground/40 mb-3"
            />
            <p className="text-sm text-muted-foreground">No documents found</p>
          </div>
        ) : (
          <div className="space-y-2">
            {documents.map((doc) => (
              <DocumentRow key={doc.id} doc={doc} />
            ))}
          </div>
        )}
      </div>
    </PageLayout>
  );
}

function DocumentRow({ doc }: { doc: DocumentResponse }) {
  const ext = doc.filename.split(".").pop()?.toUpperCase() ?? "FILE";

  return (
    <div className="group flex items-center gap-4 p-4 rounded-lg border bg-card hover:border-foreground/20 transition-all">
      <div className="size-10 rounded-md border bg-muted flex flex-col items-center justify-center shrink-0 gap-0.5">
        <FileIcon size={14} className="text-muted-foreground" />
        <span className="text-[9px]  text-muted-foreground leading-none">
          {ext}
        </span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm truncate">{doc.filename}</p>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-xs text-muted-foreground">
            {formatBytes(doc.size)}
          </span>
          {doc.project && (
            <>
              <span className="text-muted-foreground/40 text-xs">·</span>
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
              <span className="text-muted-foreground/40 text-xs">·</span>
              <span className="text-xs text-muted-foreground">
                {new Date(doc.updatedAt).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button variant="ghost" size="icon" className="size-8">
          <DownloadSimpleIcon size={14} />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="size-8 text-destructive hover:text-destructive"
        >
          <TrashIcon size={14} />
        </Button>
      </div>
    </div>
  );
}
