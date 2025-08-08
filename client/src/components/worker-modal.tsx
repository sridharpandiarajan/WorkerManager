import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Edit, Plus, FileText, User } from "lucide-react";
import type { WorkerWithCertifications } from "@shared/schema";

interface WorkerModalProps {
  worker: WorkerWithCertifications;
  isOpen: boolean;
  onClose: () => void;
}

const WorkerModal = ({ worker, isOpen, onClose }: WorkerModalProps) => {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="default" className="bg-secondary">Current</Badge>;
      case 'expiring_soon':
        return <Badge variant="secondary" className="bg-accent text-black">Expiring Soon</Badge>;
      case 'expired':
        return <Badge variant="destructive">Expired</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-screen overflow-y-auto">
        {/* Modal Header */}
        <DialogHeader className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center">
              <span className="text-xl font-bold text-gray-700">
                {getInitials(worker.nameOfWorkers)}
              </span>
            </div>
            <div>
              <DialogTitle className="text-2xl font-bold text-gray-900">
                {worker.nameOfWorkers}
              </DialogTitle>
              <p className="text-gray-600">
                {worker.designation} • ID: {worker.workersId}
              </p>
            </div>
          </div>
        </DialogHeader>

        {/* Modal Content */}
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Worker Information */}
            <div className="lg:col-span-2 space-y-6">
              {/* Personal Details */}
              <Card>
                <CardContent className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-4">Personal Information</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <label className="text-gray-500">Contact No.</label>
                      <p className="font-medium">{worker.contactNo || 'Not provided'}</p>
                    </div>
                    <div>
                      <label className="text-gray-500">Nationality</label>
                      <p className="font-medium">{worker.nationality || 'Not provided'}</p>
                    </div>
                    <div>
                      <label className="text-gray-500">WP No.</label>
                      <p className="font-medium">{worker.wpNo || 'Not specified'}</p>
                    </div>
                    <div>
                      <label className="text-gray-500">NRIC/Fin No.</label>
                      <p className="font-medium">{worker.nricFinNo || 'Not specified'}</p>
                    </div>
                    <div>
                      <label className="text-gray-500">Date of Birth</label>
                      <p className="font-medium">
                        {worker.dateOfBirth ? new Date(worker.dateOfBirth).toLocaleDateString('en-GB') : 'Not specified'}
                      </p>
                    </div>
                    <div>
                      <label className="text-gray-500">Date of Expiry</label>
                      <p className="font-medium">
                        {worker.dateOfExpiry ? new Date(worker.dateOfExpiry).toLocaleDateString('en-GB') : 'Not specified'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Certifications */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-4">Certifications</h3>
                <div className="space-y-3">
                  {worker.certifications.length > 0 ? (
                    worker.certifications.map((cert) => (
                      <div key={cert.id} className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-secondary/10 rounded-full flex items-center justify-center">
                            <FileText className="text-secondary h-4 w-4" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{cert.name}</p>
                            <p className="text-sm text-gray-600">
                              Certificate: {cert.certificateNumber || 'N/A'}
                            </p>
                            <p className="text-sm text-gray-500">
                              {cert.expiryDate 
                                ? `Valid until: ${new Date(cert.expiryDate).toLocaleDateString('en-GB')}`
                                : 'No expiry date'
                              }
                            </p>
                          </div>
                        </div>
                        {getStatusBadge(cert.status)}
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-center py-8">No certifications recorded</p>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900">Quick Actions</h3>
              <div className="space-y-2">
                <Button className="w-full bg-primary hover:bg-blue-700">
                  <Edit className="mr-2 h-4 w-4" />
                  Edit Details
                </Button>
                <Button className="w-full bg-secondary hover:bg-green-700">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Certification
                </Button>
                <Button variant="secondary" className="w-full">
                  <FileText className="mr-2 h-4 w-4" />
                  Generate Report
                </Button>
              </div>

              {/* Training Progress */}
              <Card className="mt-6">
                <CardContent className="p-4">
                  <h4 className="font-medium text-gray-900 mb-3">Training Progress</h4>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Safety Training</span>
                        <span>100%</span>
                      </div>
                      <Progress value={100} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Equipment Training</span>
                        <span>75%</span>
                      </div>
                      <Progress value={75} className="h-2" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default WorkerModal;
