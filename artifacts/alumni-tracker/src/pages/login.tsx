import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from "@/lib/auth";
import { useLoginAlumni, useAdminLogin } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Loader2, GraduationCap, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function Login() {
  const [activeTab, setActiveTab] = useState<"alumni" | "admin">("alumni");
  const { login } = useAuth();
  const { toast } = useToast();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const alumniLoginMut = useLoginAlumni();
  const adminLoginMut = useAdminLogin();

  const isPending = alumniLoginMut.isPending || adminLoginMut.isPending;

  const onSubmit = (values: LoginFormValues) => {
    const payload = { data: values };

    if (activeTab === "alumni") {
      alumniLoginMut.mutate(payload, {
        onSuccess: (res) => {
          login(res);
          toast({ title: "Welcome back!", description: "Successfully logged in as alumni." });
        },
        onError: (err) => {
          toast({ variant: "destructive", title: "Login Failed", description: err.error?.error || "Invalid credentials." });
        },
      });
    } else {
      adminLoginMut.mutate(payload, {
        onSuccess: (res) => {
          login(res);
          toast({ title: "Admin Access Granted", description: "Successfully logged in to dashboard." });
        },
        onError: (err) => {
          toast({ variant: "destructive", title: "Admin Login Failed", description: err.error?.error || "Invalid credentials." });
        },
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 py-12 px-4 sm:px-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <Card className="border-border/60 shadow-2xl shadow-primary/5">
          <CardHeader className="text-center pb-6">
            <div className="mx-auto bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mb-4">
              {activeTab === "alumni" ? (
                <GraduationCap className="w-8 h-8 text-primary" />
              ) : (
                <ShieldCheck className="w-8 h-8 text-primary" />
              )}
            </div>
            <CardTitle className="text-2xl font-display font-bold">Sign In</CardTitle>
            <CardDescription>Access your institutional account</CardDescription>
          </CardHeader>
          
          <CardContent>
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "alumni" | "admin")} className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-8 h-12">
                <TabsTrigger value="alumni" className="rounded-md h-10">Alumni</TabsTrigger>
                <TabsTrigger value="admin" className="rounded-md h-10">Administrator</TabsTrigger>
              </TabsList>
              
              <TabsContent value={activeTab} className="mt-0">
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder={activeTab === "admin" ? "admin@college.edu" : "john.doe@example.com"}
                      className="h-12 rounded-xl bg-muted/50"
                      {...form.register("email")}
                    />
                    {form.formState.errors.email && (
                      <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      className="h-12 rounded-xl bg-muted/50"
                      {...form.register("password")}
                    />
                    {form.formState.errors.password && (
                      <p className="text-sm text-destructive">{form.formState.errors.password.message}</p>
                    )}
                  </div>

                  <Button type="submit" className="w-full h-12 text-base font-semibold rounded-xl" disabled={isPending}>
                    {isPending ? (
                      <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Authenticating...</>
                    ) : (
                      "Sign In"
                    )}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
