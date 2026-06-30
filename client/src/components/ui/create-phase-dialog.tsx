import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { PlusIcon } from "@phosphor-icons/react";

const PHASE_COLORS = [
  "#6366f1",
  "#22c55e",
  "#f59e0b",
  "#ef4444",
  "#06b6d4",
  "#a855f7",
];

interface CreatePhaseDialogProps {
  projectId: number;
  onCreate?: (phase: {
    projectId: number;
    name: string;
    description: string;
    start: string;
    end: string;
    color: string;
  }) => void;
}

export function CreatePhaseDialog({
  projectId,
  onCreate,
}: CreatePhaseDialogProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [color, setColor] = useState(PHASE_COLORS[0]);

  function reset() {
    setName("");
    setDescription("");
    setStart("");
    setEnd("");
    setColor(PHASE_COLORS[0]);
  }

  function handleSubmit() {
    if (!name || !start || !end) return;
    onCreate?.({ projectId, name, description, start, end, color });
    reset();
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="gap-2">
          <PlusIcon size={14} weight="bold" />
          Add Phase
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>New phase</DialogTitle>
          <DialogDescription>
            Add a phase to track a stage of this project's timeline.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="phase-name">Name</Label>
            <Input
              id="phase-name"
              placeholder="e.g. Discovery"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phase-description">Description</Label>
            <Textarea
              id="phase-description"
              placeholder="What happens in this phase?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="phase-start">Start date</Label>
              <Input
                id="phase-start"
                type="date"
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phase-end">End date</Label>
              <Input
                id="phase-end"
                type="date"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Color</Label>
            <div className="flex items-center gap-2">
              {PHASE_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className="size-6 rounded-full ring-offset-2 ring-offset-background transition-all"
                  style={{
                    backgroundColor: c,
                    boxShadow: color === c ? `0 0 0 2px ${c}` : undefined,
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!name || !start || !end}>
            Create phase
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
