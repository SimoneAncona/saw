import {
  useCreateUserApiUserPost,
  useDeleteUserApiUserUserIdDelete,
  useGetUsersApiUserGet,
  useUpdateUserApiUserUserIdPut,
} from "@/api/orval/api";
import type { UserResponse } from "@/api/orval/schemas";
import { PageLayout } from "@/components/layout";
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
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { cn, getDeterministicGradient } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  FolderOpenIcon,
  MagnifyingGlassIcon,
  PencilSimpleIcon,
  PlusIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as z from "zod";

const formSchema = z.discriminatedUnion("isEditing", [
  z.object({
    isEditing: z.literal(false),
    email: z.email(),
    name: z.string().min(1),
    password: z.string().min(6),
  }),
  z.object({
    isEditing: z.literal(true),
    email: z.email(),
    name: z.string().min(1),
    password: z.union([z.string().min(6), z.string().length(0)]),
  }),
]);

export default function UsersPage() {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<null | number>(null);
  const { data: users, refetch: refetchUsers } = useGetUsersApiUserGet();
  const { mutateAsync: createUser } = useCreateUserApiUserPost();
  const { mutateAsync: editUser } = useUpdateUserApiUserUserIdPut();
  const { mutateAsync: deleteUser } = useDeleteUserApiUserUserIdDelete();
  const filteredUsers: UserResponse[] = (users?.data ?? []).filter(
    (u) =>
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.name.toLowerCase().includes(search.toLowerCase()),
  );
  const navigate = useNavigate();

  const { user: currentUser, logout } = useAuth();

  const defaultValues: z.infer<typeof formSchema> = {
    isEditing: false,
    email: "",
    name: "",
    password: "",
  };
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultValues,
  });

  useEffect(() => {
    const handleError = (e: Event) => {
      e.preventDefault();
      toast.error("Cannot edit or delete the admin");
    };
    addEventListener("api:forbidden-error", handleError);
    return () => {
      removeEventListener("api:forbidden-error", handleError);
    };
  }, []);

  const handleCreateUser = (d: z.infer<typeof formSchema>) => {
    createUser({
      data: { name: d.name, email: d.email, password: d.password },
    }).then(() => {
      refetchUsers();
      setOpen(false);
    });
  };

  const handleEditUser = (d: z.infer<typeof formSchema>) => {
    editUser({
      userId: editingUser!,
      data: {
        name: d.name,
        email: d.email,
        password: d.password ? d.password : null,
      },
    }).then(() => {
      refetchUsers();
      setOpen(false);
    });
  };

  return (
    <PageLayout
      title="Users"
      description={(users?.total || 0) + " users"}
      actions={
        <Button
          size="sm"
          className="gap-2"
          onClick={() => {
            setOpen(true);
            form.reset(defaultValues);
            setEditingUser(null);
          }}
        >
          <PlusIcon size={14} weight="bold" />
          New User
        </Button>
      }
    >
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingUser ? "Edit" : "New"} user</DialogTitle>
            <DialogDescription>Add a new project</DialogDescription>
          </DialogHeader>
          <form
            onSubmit={form.handleSubmit(
              editingUser ? handleEditUser : handleCreateUser,
            )}
          >
            <FieldGroup>
              <Controller
                name="name"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field>
                    <FieldLabel htmlFor="name">Name</FieldLabel>
                    <Input {...field} />
                    <FieldError>{fieldState.error?.message}</FieldError>
                  </Field>
                )}
              ></Controller>
              <Controller
                name="email"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field>
                    <FieldLabel htmlFor="email">Email</FieldLabel>
                    <Input {...field} />
                    <FieldError>{fieldState.error?.message}</FieldError>
                  </Field>
                )}
              ></Controller>

              <Controller
                name="password"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field>
                    <FieldLabel htmlFor="password">Password</FieldLabel>
                    {editingUser && (
                      <p className="text-gray-400">
                        Leave blank to keep the password unchanged
                      </p>
                    )}
                    <Input type="password" {...field} />
                    <FieldError>{fieldState.error?.message}</FieldError>
                  </Field>
                )}
              ></Controller>
            </FieldGroup>
            <div className="mt-4">
              <DialogFooter>
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">{editingUser ? "Edit" : "Create"}</Button>
              </DialogFooter>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <div className="space-y-4">
        {/* Search */}
        <div className="relative">
          <MagnifyingGlassIcon
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9  text-sm"
          />
        </div>

        {/* Projects list */}
        {users?.total === 0 ? (
          <div className="py-20 text-center">
            <FolderOpenIcon
              size={40}
              className="mx-auto text-muted-foreground/40 mb-3"
            />
            <p className="text-sm text-muted-foreground">No users found</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {filteredUsers.map((user) => (
              <div className="group flex items-center gap-3 rounded-lg border bg-card p-3 hover:border-foreground/20 transition-all">
                <div
                  className={cn(
                    "w-10 h-10 rounded-full flex justify-center items-center font-bold text-white",
                    getDeterministicGradient(user.name[0]),
                    user.name.includes(" ") ? "text-sm" : "text-xl",
                  )}
                >
                  {user.name[0].toUpperCase()}
                  {user.name.includes(" ")
                    ? user.name.split(" ")[1][0].toUpperCase()
                    : ""}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{user.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">
                    {user.email}
                  </p>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    onClick={() => {
                      setOpen(true);
                      form.reset({
                        isEditing: true,
                        name: user.name,
                        email: user.email,
                        password: "",
                      });
                      setEditingUser(user.id);
                    }}
                  >
                    <PencilSimpleIcon size={14} />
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
                          {currentUser?.id == user.id
                            ? "You are deleting yourself, you will logout automatically"
                            : "This action cannot be undone."}
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => {
                            deleteUser({ userId: user.id }).then(() => {
                              if (currentUser?.id == user.id) {
                                logout();
                                navigate("/login");
                              } else {
                                refetchUsers();
                              }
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
            ))}
          </div>
        )}
      </div>
    </PageLayout>
  );
}
