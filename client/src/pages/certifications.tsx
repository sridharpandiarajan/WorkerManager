import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Search, Plus, AlertTriangle } from "lucide-react";
import { useState } from "react";

const Certifications = () => {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: certifications = [], isLoading } = useQuery<any[]>({
    queryKey: ['/api/certifications'],
  });

  const { data: expiring = [] } = useQuery<any[]>({
    queryKey: ['/api/certifications/expiring/30'],
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="default" className="bg-secondary">Active</Badge>;
      case 'expiring_soon':
        return <Badge variant="secondary" className="bg-accent text-black">Expiring Soon</Badge>;
      case 'expired':
        return <Badge variant="destructive">Expired</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 overflow-y-auto p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Certifications</h2>
            <p className="text-sm text-gray-600">Track and manage worker certifications</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Input
                type="text"
                placeholder="Search certifications..."
                className="w-64 pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            </div>
            <Button className="bg-primary hover:bg-blue-700">
              <Plus className="mr-2 h-4 w-4" />
              Add Certification
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Alerts */}
        {expiring.length > 0 && (
          <Card className="border-amber-200 bg-amber-50">
            <CardHeader>
              <CardTitle className="flex items-center text-amber-800">
                <AlertTriangle className="mr-2 h-5 w-5" />
                Certifications Expiring Soon
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-amber-700 mb-2">
                {expiring.length} certification(s) expire within the next 30 days
              </p>
              <div className="space-y-2">
                {expiring.slice(0, 3).map((cert: any) => (
                  <div key={cert.id} className="text-sm text-amber-800">
                    • {cert.worker.name} - {cert.name} 
                    {cert.expiryDate && ` (expires ${new Date(cert.expiryDate).toLocaleDateString()})`}
                  </div>
                ))}
                {expiring.length > 3 && (
                  <p className="text-sm text-amber-700">And {expiring.length - 3} more...</p>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-gray-900">{certifications.length}</div>
              <p className="text-sm text-gray-600">Total Certifications</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-secondary">
                {certifications.filter((c: any) => c.status === 'active').length}
              </div>
              <p className="text-sm text-gray-600">Active</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-accent">
                {certifications.filter((c: any) => c.status === 'expiring_soon').length}
              </div>
              <p className="text-sm text-gray-600">Expiring Soon</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-destructive">
                {certifications.filter((c: any) => c.status === 'expired').length}
              </div>
              <p className="text-sm text-gray-600">Expired</p>
            </CardContent>
          </Card>
        </div>

        {/* Certifications Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Certifications</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Certification</TableHead>
                  <TableHead>Certificate No.</TableHead>
                  <TableHead>Worker</TableHead>
                  <TableHead>Issued Date</TableHead>
                  <TableHead>Expiry Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {certifications.map((cert: any) => (
                  <TableRow key={cert.id}>
                    <TableCell>
                      <div className="font-medium">{cert.name}</div>
                    </TableCell>
                    <TableCell>
                      <div className="font-mono text-sm">{cert.certificateNumber || 'N/A'}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-gray-900">Worker #{cert.workerId.slice(0, 8)}</div>
                    </TableCell>
                    <TableCell>
                      {cert.issuedDate ? new Date(cert.issuedDate).toLocaleDateString() : 'Not set'}
                    </TableCell>
                    <TableCell>
                      {cert.expiryDate ? new Date(cert.expiryDate).toLocaleDateString() : 'No expiry'}
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(cert.status)}
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm">
                        Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {certifications.length === 0 && (
              <div className="text-center py-8">
                <p className="text-gray-500">No certifications found.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Certifications;
