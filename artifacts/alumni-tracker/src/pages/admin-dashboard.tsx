import { useState } from "react";
import { useGetStats, useListAlumni, useGetDepartments, useGetBatches } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, CartesianGrid } from "recharts";
import { Users, Briefcase, GraduationCap, Building2, Search, FilterX, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

const PIE_COLORS = ['#3b82f6', '#8b5cf6', '#94a3b8']; // Primary, Purple, Slate

export default function AdminDashboard() {
  const [filters, setFilters] = useState({ department: "", batch: "", status: "", search: "" });
  const [selectedAlumni, setSelectedAlumni] = useState<any | null>(null);

  const { data: stats, isLoading: statsLoading } = useGetStats();
  
  // Clean filters for query
  const cleanFilters = Object.fromEntries(Object.entries(filters).filter(([_, v]) => v !== ""));
  const { data: listData, isLoading: listLoading } = useListAlumni({ ...cleanFilters, page: 1, limit: 100 });
  
  const { data: depts } = useGetDepartments();
  const { data: batches } = useGetBatches();

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({ department: "", batch: "", status: "", search: "" });
  };

  if (statsLoading) {
    return <div className="flex-1 flex items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>;
  }

  const pieData = [
    { name: 'Placed', value: stats?.placedCount || 0 },
    { name: 'Studying', value: stats?.studyingCount || 0 },
    { name: 'Other', value: stats?.otherCount || 0 }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-1">Platform overview and detailed alumni directory.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border/50 shadow-sm bg-gradient-to-br from-white to-blue-50/50">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Alumni</p>
                <p className="text-3xl font-bold mt-1">{stats?.totalAlumni}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50 shadow-sm bg-gradient-to-br from-white to-emerald-50/50">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Placed / Working</p>
                <p className="text-3xl font-bold mt-1">{stats?.placedCount}</p>
              </div>
              <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center">
                <Briefcase className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50 shadow-sm bg-gradient-to-br from-white to-purple-50/50">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Higher Studies</p>
                <p className="text-3xl font-bold mt-1">{stats?.studyingCount}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center">
                <GraduationCap className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Other / Seeking</p>
                <p className="text-3xl font-bold mt-1">{stats?.otherCount}</p>
              </div>
              <div className="w-12 h-12 bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center">
                <Building2 className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-sm border-border">
          <CardHeader>
            <CardTitle>Department Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer>
                <BarChart data={stats?.departmentBreakdown} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <RechartsTooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} maxBarSize={50} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-sm border-border">
          <CardHeader>
            <CardTitle>Current Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-6 mt-2">
                {pieData.map((entry, index) => (
                  <div key={entry.name} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }} />
                    {entry.name}
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Directory Table */}
      <Card className="shadow-md border-border/60">
        <CardHeader className="border-b border-border/40 bg-slate-50/50 pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <CardTitle>Alumni Directory</CardTitle>
              <CardDescription>Browse, filter, and search all registered alumni.</CardDescription>
            </div>
            
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-full md:w-64">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search by name..." 
                  className="pl-9 h-9"
                  value={filters.search}
                  onChange={(e) => handleFilterChange("search", e.target.value)}
                />
              </div>
              <select
                className="h-9 rounded-md border border-input bg-background px-3 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                value={filters.department}
                onChange={(e) => handleFilterChange("department", e.target.value)}
              >
                <option value="">All Departments</option>
                {depts?.items.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              <select
                className="h-9 rounded-md border border-input bg-background px-3 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                value={filters.status}
                onChange={(e) => handleFilterChange("status", e.target.value)}
              >
                <option value="">All Statuses</option>
                <option value="placed">Placed</option>
                <option value="studying">Studying</option>
                <option value="other">Other</option>
              </select>
              <button 
                onClick={clearFilters}
                className="h-9 px-3 text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
              >
                <FilterX className="w-4 h-4" /> Clear
              </button>
            </div>
          </div>
        </CardHeader>
        
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Batch</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Organization</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {listLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" /> Loading records...
                  </TableCell>
                </TableRow>
              ) : listData?.alumni.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                    No alumni found matching current filters.
                  </TableCell>
                </TableRow>
              ) : (
                listData?.alumni.map((alumnus) => (
                  <TableRow 
                    key={alumnus.id} 
                    className="cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => setSelectedAlumni(alumnus)}
                  >
                    <TableCell className="font-medium">{alumnus.name}</TableCell>
                    <TableCell>{alumnus.passoutYear}</TableCell>
                    <TableCell>{alumnus.department}</TableCell>
                    <TableCell>
                      <Badge variant={alumnus.currentStatus === 'placed' ? 'default' : alumnus.currentStatus === 'studying' ? 'secondary' : 'outline'} className="capitalize">
                        {alumnus.currentStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {alumnus.company || alumnus.higherStudiesInstitution || '-'}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Alumni Detail Dialog */}
      <Dialog open={!!selectedAlumni} onOpenChange={(o) => !o && setSelectedAlumni(null)}>
        <DialogContent className="sm:max-w-[500px]">
          {selectedAlumni && (
            <>
              <DialogHeader>
                <DialogTitle>Alumni Profile</DialogTitle>
              </DialogHeader>
              <div className="py-4">
                <div className="flex items-center gap-4 mb-6 pb-6 border-b">
                  <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center text-2xl font-bold">
                    {selectedAlumni.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">{selectedAlumni.name}</h3>
                    <p className="text-muted-foreground">{selectedAlumni.email}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
                  <div>
                    <p className="text-muted-foreground mb-1">Degree & Dept</p>
                    <p className="font-medium">{selectedAlumni.degree} in {selectedAlumni.department}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground mb-1">Passout Year</p>
                    <p className="font-medium">{selectedAlumni.passoutYear}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-muted-foreground mb-1">Current Status</p>
                    <div className="flex items-center gap-2">
                      <Badge className="capitalize">{selectedAlumni.currentStatus}</Badge>
                      {selectedAlumni.company && <span className="font-medium">at {selectedAlumni.company} ({selectedAlumni.jobRole})</span>}
                      {selectedAlumni.higherStudiesInstitution && <span className="font-medium">at {selectedAlumni.higherStudiesInstitution}</span>}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <p className="text-muted-foreground mb-1">Skills</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {selectedAlumni.skills.split(',').map((s: string, i: number) => (
                        <Badge key={i} variant="secondary" className="font-normal">{s.trim()}</Badge>
                      ))}
                    </div>
                  </div>
                  {selectedAlumni.linkedinUrl && (
                    <div className="col-span-2">
                      <p className="text-muted-foreground mb-1">LinkedIn</p>
                      <a href={selectedAlumni.linkedinUrl} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                        {selectedAlumni.linkedinUrl}
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
