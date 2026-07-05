import { useLoginApiAuthLoginPost } from "@/api/orval/api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { mutateAsync: login } = useLoginApiAuthLoginPost();
  const navigate = useNavigate();
  const { setAuth } = useAuth();

  const handleLogin = useCallback(() => {
    if (!email || !password || !email.includes("@")) {
      toast("Input a valid email and a password");
      return;
    }
    login({ data: { email, password } }).then((d) => {
      setAuth({ email: d.email, id: d.id, name: d.name });
      navigate("/");
    });
  }, [email, login, navigate, password, setAuth]);

  useEffect(() => {
    const handleError = (e: Event) => {
      e.preventDefault();
      toast.error("Invalid credentials or no user found");
    };
    const handleEnter = (e: KeyboardEvent) => {
      if (e.key == "Enter") {
        e.preventDefault();
        handleLogin();
      }
    };
    addEventListener("api:not-found-error", handleError);
    addEventListener("api:forbidden-error", handleError);
    addEventListener("keypress", handleEnter);
    return () => {
      removeEventListener("api:not-found-error", handleError);
      removeEventListener("api:forbidden-error", handleError);
      removeEventListener("keypress", handleEnter);
    };
  }, [handleLogin]);

  return (
    <div className="flex flex-row w-full min-h-dvh items-center justify-center">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Login</CardTitle>
        </CardHeader>
        <CardContent>
          <form>
            <div className="flex flex-col gap-6">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="user@example.com"
                  required
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
          </form>
        </CardContent>
        <CardFooter className="flex-col gap-2">
          <Button className="w-full" onClick={handleLogin}>
            Login
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
