import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { Course } from "@shared/schema";

interface WorkerFormProps {
  isOpen: boolean;
  onClose: () => void;
}

const WorkerForm = ({ isOpen, onClose }: WorkerFormProps) => {
  const [formData, setFormData] = useState({
    entity: "",
    serialNumber: "",
    workersId: "",
    nameOfWorkers: "",
    designation: "",
    contactNo: "",
    nationality: "",
    wpNo: "",
    nricFinNo: "",
    dateOfExpiry: "",
    dateOfBirth: "",
  });
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: courses = [] } = useQuery<Course[]>({
    queryKey: ['/api/courses'],
  });

  const createWorkerMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/workers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        throw new Error('Failed to create worker');
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Worker added successfully",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/workers'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
      handleClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add worker",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.workersId || !formData.nameOfWorkers) {
      toast({
        title: "Validation Error",
        description: "Workers ID and Name are required",
        variant: "destructive",
      });
      return;
    }

    const submitData = {
      ...formData,
      dateOfExpiry: formData.dateOfExpiry ? new Date(formData.dateOfExpiry) : null,
      dateOfBirth: formData.dateOfBirth ? new Date(formData.dateOfBirth) : null,
    };

    createWorkerMutation.mutate(submitData);
  };

  const handleClose = () => {
    setFormData({
      entity: "",
      serialNumber: "",
      workersId: "",
      nameOfWorkers: "",
      designation: "",
      contactNo: "",
      nationality: "",
      wpNo: "",
      nricFinNo: "",
      dateOfExpiry: "",
      dateOfBirth: "",
    });
    setSelectedCourses([]);
    onClose();
  };

  const addCourse = (courseId: string) => {
    if (!selectedCourses.includes(courseId)) {
      setSelectedCourses([...selectedCourses, courseId]);
    }
  };

  const removeCourse = (courseId: string) => {
    setSelectedCourses(selectedCourses.filter(id => id !== courseId));
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-screen overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Worker</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="entity">Entity</Label>
              <Input
                id="entity"
                value={formData.entity}
                onChange={(e) => setFormData({...formData, entity: e.target.value})}
                placeholder="Enter entity"
              />
            </div>

            <div>
              <Label htmlFor="serialNumber">S/N</Label>
              <Input
                id="serialNumber"
                value={formData.serialNumber}
                onChange={(e) => setFormData({...formData, serialNumber: e.target.value})}
                placeholder="Serial number"
              />
            </div>

            <div>
              <Label htmlFor="workersId">Workers ID *</Label>
              <Input
                id="workersId"
                value={formData.workersId}
                onChange={(e) => setFormData({...formData, workersId: e.target.value})}
                placeholder="Enter workers ID"
                required
              />
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="nameOfWorkers">Name of Workers *</Label>
              <Input
                id="nameOfWorkers"
                value={formData.nameOfWorkers}
                onChange={(e) => setFormData({...formData, nameOfWorkers: e.target.value})}
                placeholder="Enter full name"
                required
              />
            </div>

            <div>
              <Label htmlFor="designation">Designation</Label>
              <Input
                id="designation"
                value={formData.designation}
                onChange={(e) => setFormData({...formData, designation: e.target.value})}
                placeholder="Job designation"
              />
            </div>

            <div>
              <Label htmlFor="contactNo">Contact No.</Label>
              <Input
                id="contactNo"
                value={formData.contactNo}
                onChange={(e) => setFormData({...formData, contactNo: e.target.value})}
                placeholder="Phone number"
              />
            </div>

            <div>
              <Label htmlFor="nationality">Nationality</Label>
              <Input
                id="nationality"
                value={formData.nationality}
                onChange={(e) => setFormData({...formData, nationality: e.target.value})}
                placeholder="Nationality"
              />
            </div>

            <div>
              <Label htmlFor="wpNo">WP No.</Label>
              <Input
                id="wpNo"
                value={formData.wpNo}
                onChange={(e) => setFormData({...formData, wpNo: e.target.value})}
                placeholder="Work permit number"
              />
            </div>

            <div>
              <Label htmlFor="nricFinNo">NRIC / Fin No</Label>
              <Input
                id="nricFinNo"
                value={formData.nricFinNo}
                onChange={(e) => setFormData({...formData, nricFinNo: e.target.value})}
                placeholder="NRIC or FIN number"
              />
            </div>

            <div>
              <Label htmlFor="dateOfExpiry">Date of Expiry</Label>
              <Input
                id="dateOfExpiry"
                type="date"
                value={formData.dateOfExpiry}
                onChange={(e) => setFormData({...formData, dateOfExpiry: e.target.value})}
              />
            </div>

            <div>
              <Label htmlFor="dateOfBirth">Date of Birth</Label>
              <Input
                id="dateOfBirth"
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) => setFormData({...formData, dateOfBirth: e.target.value})}
              />
            </div>
          </div>

          {/* Course Assignment */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Assign Courses</h3>
            
            <div>
              <Label htmlFor="courseSelect">Select Course</Label>
              <Select onValueChange={addCourse}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a course to assign" />
                </SelectTrigger>
                <SelectContent>
                  {courses.map((course) => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedCourses.length > 0 && (
              <div>
                <Label>Selected Courses</Label>
                <div className="space-y-2 mt-2">
                  {selectedCourses.map((courseId) => {
                    const course = courses.find(c => c.id === courseId);
                    return (
                      <div key={courseId} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <span>{course?.name}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeCourse(courseId)}
                        >
                          Remove
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-3">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={createWorkerMutation.isPending}
              className="bg-primary hover:bg-blue-700"
            >
              {createWorkerMutation.isPending ? "Adding..." : "Add Worker"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default WorkerForm;