import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useLocation, Link } from "wouter";
import { useRegisterAlumni } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  passoutYear: z.string().regex(/^\d{4}$/, "Must be a valid 4-digit year"),
  degree: z.string().min(2, "Degree is required"),
  department: z.string().min(2, "Department is required"),
  skills: z.string().min(2, "List at least one skill"),
  currentStatus: z.enum(["placed", "studying", "other"]),
  company: z.string().optional().nullable(),
  jobRole: z.string().optional().nullable(),
  higherStudiesInstitution: z.string().optional().nullable(),
  linkedinUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  phoneNumber: z.string().optional().nullable(),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function Register() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const registerMut = useRegisterAlumni();

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      currentStatus: "placed",
    },
  });

  const currentStatus = form.watch("currentStatus");

  const onSubmit = (values: RegisterFormValues) => {
    // Clean up conditional fields based on status to prevent junk data
    if (values.currentStatus !== "placed") {
      values.company = null;
      values.jobRole = null;
    }
    if (values.currentStatus !== "studying") {
      values.higherStudiesInstitution = null;
    }

    registerMut.mutate({ data: values }, {
      onSuccess: () => {
        toast({ title: "Registration Successful", description: "You can now log in with your credentials." });
        setLocation("/login");
      },
      onError: (err) => {
        toast({ variant: "destructive", title: "Registration Failed", description: err.error?.error || "Could not register." });
      },
    });
  };

  return (
    <div className="min-h-screen bg-muted/30 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-4xl"
      >
        <Link href="/login" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to login
        </Link>
        
        <Card className="border-border/60 shadow-xl overflow-hidden">
          <div className="h-2 w-full bg-gradient-to-r from-primary to-blue-400" />
          <CardHeader className="pb-8 border-b border-border/50 bg-slate-50/50">
            <CardTitle className="text-3xl font-display font-bold">Join the Alumni Network</CardTitle>
            <CardDescription className="text-base mt-2">
              Fill in your details below to create your official profile in our directory.
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-8">
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              
              {/* Personal Details */}
              <div>
                <h3 className="text-lg font-semibold border-b pb-2 mb-4">Personal Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name *</Label>
                    <Input id="name" {...form.register("name")} className="rounded-xl" />
                    {form.formState.errors.name && <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address *</Label>
                    <Input id="email" type="email" {...form.register("email")} className="rounded-xl" />
                    {form.formState.errors.email && <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password *</Label>
                    <Input id="password" type="password" {...form.register("password")} className="rounded-xl" />
                    {form.formState.errors.password && <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phoneNumber">Phone Number</Label>
                    <Input id="phoneNumber" {...form.register("phoneNumber")} className="rounded-xl" />
                  </div>
                </div>
              </div>

              {/* Academic Background */}
              <div>
                <h3 className="text-lg font-semibold border-b pb-2 mb-4">Academic Background</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="passoutYear">Passout Year *</Label>
                    <Input id="passoutYear" placeholder="YYYY" {...form.register("passoutYear")} className="rounded-xl" />
                    {form.formState.errors.passoutYear && <p className="text-xs text-destructive">{form.formState.errors.passoutYear.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="degree">Degree *</Label>
                    <Input id="degree" placeholder="B.Tech, MBA..." {...form.register("degree")} className="rounded-xl" />
                    {form.formState.errors.degree && <p className="text-xs text-destructive">{form.formState.errors.degree.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="department">Department *</Label>
                    <Input id="department" placeholder="CSE, ECE..." {...form.register("department")} className="rounded-xl" />
                    {form.formState.errors.department && <p className="text-xs text-destructive">{form.formState.errors.department.message}</p>}
                  </div>
                </div>
              </div>

              {/* Professional Profile */}
              <div>
                <h3 className="text-lg font-semibold border-b pb-2 mb-4">Professional Profile</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div className="space-y-2">
                    <Label htmlFor="skills">Skills (comma separated) *</Label>
                    <Input id="skills" placeholder="Python, React, Machine Learning..." {...form.register("skills")} className="rounded-xl" />
                    {form.formState.errors.skills && <p className="text-xs text-destructive">{form.formState.errors.skills.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="linkedinUrl">LinkedIn URL</Label>
                    <Input id="linkedinUrl" placeholder="https://linkedin.com/in/..." {...form.register("linkedinUrl")} className="rounded-xl" />
                    {form.formState.errors.linkedinUrl && <p className="text-xs text-destructive">{form.formState.errors.linkedinUrl.message}</p>}
                  </div>
                </div>

                <div className="space-y-4 bg-muted/30 p-6 rounded-xl border border-border">
                  <div className="space-y-2 max-w-sm">
                    <Label htmlFor="currentStatus">Current Status *</Label>
                    <select
                      id="currentStatus"
                      {...form.register("currentStatus")}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                    >
                      <option value="placed">Employed / Placed</option>
                      <option value="studying">Pursuing Higher Studies</option>
                      <option value="other">Other / Seeking Opportunities</option>
                    </select>
                  </div>

                  {currentStatus === "placed" && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                      <div className="space-y-2">
                        <Label htmlFor="company">Company Name</Label>
                        <Input id="company" {...form.register("company")} className="rounded-xl bg-white" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="jobRole">Job Role / Designation</Label>
                        <Input id="jobRole" {...form.register("jobRole")} className="rounded-xl bg-white" />
                      </div>
                    </motion.div>
                  )}

                  {currentStatus === "studying" && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="pt-2">
                      <div className="space-y-2 max-w-md">
                        <Label htmlFor="higherStudiesInstitution">Institution / University Name</Label>
                        <Input id="higherStudiesInstitution" {...form.register("higherStudiesInstitution")} className="rounded-xl bg-white" />
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>

              <div className="pt-6 border-t flex justify-end">
                <Button type="submit" size="lg" className="rounded-xl px-10 h-12" disabled={registerMut.isPending}>
                  {registerMut.isPending && <Loader2 className="w-5 h-5 mr-2 animate-spin" />}
                  Complete Registration
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
