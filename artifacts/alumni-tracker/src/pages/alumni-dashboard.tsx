import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { useGetMyProfile, useUpdateMyProfile } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Briefcase, GraduationCap, MapPin, Mail, Phone, ExternalLink, Calendar, PenLine, Loader2 } from "lucide-react";
import { getGetMyProfileQueryKey } from "@workspace/api-client-react";
import { motion } from "framer-motion";

const updateSchema = z.object({
  name: z.string().min(2),
  passoutYear: z.string().regex(/^\d{4}$/),
  degree: z.string().min(2),
  department: z.string().min(2),
  skills: z.string().min(2),
  currentStatus: z.enum(["placed", "studying", "other"]),
  company: z.string().optional().nullable(),
  jobRole: z.string().optional().nullable(),
  higherStudiesInstitution: z.string().optional().nullable(),
  linkedinUrl: z.string().optional().nullable(),
  phoneNumber: z.string().optional().nullable(),
});

type UpdateFormValues = z.infer<typeof updateSchema>;

export default function AlumniDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: profile, isLoading } = useGetMyProfile({ alumniId: user?.id as number }, { query: { enabled: !!user?.id } });
  const updateMut = useUpdateMyProfile();

  const form = useForm<UpdateFormValues>({
    resolver: zodResolver(updateSchema),
  });

  useEffect(() => {
    if (profile) {
      form.reset({
        name: profile.name,
        passoutYear: profile.passoutYear,
        degree: profile.degree,
        department: profile.department,
        skills: profile.skills,
        currentStatus: profile.currentStatus,
        company: profile.company,
        jobRole: profile.jobRole,
        higherStudiesInstitution: profile.higherStudiesInstitution,
        linkedinUrl: profile.linkedinUrl,
        phoneNumber: profile.phoneNumber,
      });
    }
  }, [profile, form]);

  const currentStatus = form.watch("currentStatus");

  const onSubmit = (values: UpdateFormValues) => {
    if (!user) return;
    
    // Clean fields
    if (values.currentStatus !== "placed") { values.company = null; values.jobRole = null; }
    if (values.currentStatus !== "studying") { values.higherStudiesInstitution = null; }

    updateMut.mutate({ data: { id: user.id, ...values } }, {
      onSuccess: () => {
        toast({ title: "Profile Updated", description: "Your information has been successfully saved." });
        queryClient.invalidateQueries({ queryKey: getGetMyProfileQueryKey({ alumniId: user.id }) });
        setIsDialogOpen(false);
      },
      onError: (err) => {
        toast({ variant: "destructive", title: "Update Failed", description: err.error?.error || "An error occurred." });
      }
    });
  };

  if (isLoading || !profile) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Welcome back, {profile.name.split(' ')[0]}!</h1>
            <p className="text-muted-foreground mt-1">Manage your alumni profile and keep your network updated.</p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="rounded-xl shadow-md gap-2">
                <PenLine className="w-4 h-4" /> Edit Profile
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Edit Your Profile</DialogTitle>
              </DialogHeader>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Full Name</Label>
                    <Input {...form.register("name")} />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone Number</Label>
                    <Input {...form.register("phoneNumber")} />
                  </div>
                  <div className="space-y-2">
                    <Label>Passout Year</Label>
                    <Input {...form.register("passoutYear")} />
                  </div>
                  <div className="space-y-2">
                    <Label>Degree</Label>
                    <Input {...form.register("degree")} />
                  </div>
                  <div className="space-y-2">
                    <Label>Department</Label>
                    <Input {...form.register("department")} />
                  </div>
                  <div className="space-y-2">
                    <Label>Skills (comma separated)</Label>
                    <Input {...form.register("skills")} />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>LinkedIn URL</Label>
                    <Input {...form.register("linkedinUrl")} />
                  </div>
                  
                  <div className="space-y-2 md:col-span-2 mt-4">
                    <Label>Current Status</Label>
                    <select
                      {...form.register("currentStatus")}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                    >
                      <option value="placed">Placed / Working</option>
                      <option value="studying">Higher Studies</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  {currentStatus === "placed" && (
                    <>
                      <div className="space-y-2">
                        <Label>Company</Label>
                        <Input {...form.register("company")} />
                      </div>
                      <div className="space-y-2">
                        <Label>Job Role</Label>
                        <Input {...form.register("jobRole")} />
                      </div>
                    </>
                  )}
                  {currentStatus === "studying" && (
                    <div className="space-y-2 md:col-span-2">
                      <Label>Institution</Label>
                      <Input {...form.register("higherStudiesInstitution")} />
                    </div>
                  )}
                </div>
                
                <div className="flex justify-end pt-4 border-t">
                  <Button type="submit" disabled={updateMut.isPending}>
                    {updateMut.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Save Changes
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Identity Card */}
          <Card className="md:col-span-1 border-border shadow-sm">
            <CardContent className="pt-8 flex flex-col items-center text-center">
              <div className="w-24 h-24 bg-primary/10 text-primary rounded-full flex items-center justify-center text-3xl font-bold mb-4">
                {profile.name.charAt(0)}
              </div>
              <h2 className="text-xl font-bold">{profile.name}</h2>
              <p className="text-muted-foreground">{profile.email}</p>
              
              <Badge className="mt-4 px-3 py-1" variant={profile.currentStatus === 'placed' ? 'default' : profile.currentStatus === 'studying' ? 'secondary' : 'outline'}>
                {profile.currentStatus === 'placed' ? 'Working Professional' : 
                 profile.currentStatus === 'studying' ? 'Higher Studies' : 'Seeking Opportunities'}
              </Badge>

              <div className="w-full mt-8 space-y-4 text-sm text-left">
                {profile.phoneNumber && (
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <Phone className="w-4 h-4 text-primary" /> {profile.phoneNumber}
                  </div>
                )}
                <div className="flex items-center gap-3 text-muted-foreground">
                  <Mail className="w-4 h-4 text-primary" /> {profile.email}
                </div>
                {profile.linkedinUrl && (
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <ExternalLink className="w-4 h-4 text-primary" /> 
                    <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="hover:text-primary hover:underline truncate">
                      LinkedIn Profile
                    </a>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Details Column */}
          <div className="md:col-span-2 space-y-6">
            <Card className="border-border shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <GraduationCap className="w-5 h-5 text-primary" /> Academic History
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Degree</p>
                  <p className="font-semibold">{profile.degree}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Department</p>
                  <p className="font-semibold">{profile.department}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Passout Year</p>
                  <div className="flex items-center gap-2 font-semibold">
                    <Calendar className="w-4 h-4 text-muted-foreground" /> {profile.passoutYear}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Briefcase className="w-5 h-5 text-primary" /> Current Status & Skills
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {profile.currentStatus === 'placed' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-slate-50 p-4 rounded-xl border border-border">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-1">Company</p>
                      <div className="flex items-center gap-2 font-semibold">
                        <Briefcase className="w-4 h-4 text-primary" /> {profile.company}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-1">Job Role</p>
                      <p className="font-semibold">{profile.jobRole}</p>
                    </div>
                  </div>
                )}

                {profile.currentStatus === 'studying' && (
                  <div className="bg-slate-50 p-4 rounded-xl border border-border">
                    <p className="text-sm font-medium text-muted-foreground mb-1">Institution</p>
                    <div className="flex items-center gap-2 font-semibold">
                      <MapPin className="w-4 h-4 text-primary" /> {profile.higherStudiesInstitution}
                    </div>
                  </div>
                )}

                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-3">Professional Skills</p>
                  <div className="flex flex-wrap gap-2">
                    {profile.skills.split(',').map((skill, i) => (
                      <Badge key={i} variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20">
                        {skill.trim()}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
