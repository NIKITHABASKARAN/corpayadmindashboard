import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/table';
import { FileUpload } from '../FileUpload';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, Upload, ImageIcon } from 'lucide-react';

interface Employee {
  id: string;
  name: string;
  milestone: string;
  description: string;
  photoUrl?: string;
  date: string;
}

export function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([
    {
      id: '1',
      name: 'David Martinez',
      milestone: 'Work Anniversary',
      description: '10 Years in Finance',
      date: '2024-12-15'
    },
    {
      id: '2',
      name: 'Jessica Taylor',
      milestone: 'Promotion',
      description: 'Promoted to Senior Manager',
      date: '2024-12-10'
    }
  ]);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    milestone: '',
    description: '',
    photoUrl: '',
    date: ''
  });

  const handleSubmit = async () => {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));

      let photoUrl = formData.photoUrl;
      
      if (photoFile) {
        // POST /api/admin/employees/upload-photo
        photoUrl = URL.createObjectURL(photoFile);
      }

      if (editingEmployee) {
        // PUT /api/admin/employees
        setEmployees(employees.map(e => 
          e.id === editingEmployee.id 
            ? { ...e, ...formData, photoUrl }
            : e
        ));
        toast.success('Employee updated successfully');
      } else {
        // POST /api/admin/employees
        const newEmployee: Employee = {
          id: Date.now().toString(),
          ...formData,
          photoUrl
        };
        setEmployees([newEmployee, ...employees]);
        toast.success('Employee added successfully');
      }

      handleDialogClose();
    } catch (error) {
      toast.error('Operation failed');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      setEmployees(employees.filter(e => e.id !== id));
      toast.success('Employee removed successfully');
    } catch (error) {
      toast.error('Delete failed');
    }
  };

  const handleEdit = (employee: Employee) => {
    setEditingEmployee(employee);
    setFormData({
      name: employee.name,
      milestone: employee.milestone,
      description: employee.description,
      photoUrl: employee.photoUrl || '',
      date: employee.date
    });
    setIsDialogOpen(true);
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setEditingEmployee(null);
    setFormData({ name: '', milestone: '', description: '', photoUrl: '', date: '' });
    setPhotoFile(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl text-white mb-2">Employee Milestones</h1>
          <p className="text-gray-400">Manage employee achievements and milestones</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-pink-600 hover:bg-pink-700">
              <Plus className="w-4 h-4 mr-2" />
              Add Employee
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[#3d0f1f] border-white/20 text-white max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingEmployee ? 'Edit Employee' : 'Add New Employee'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Employee Name</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="John Doe"
                  className="bg-white/10 border-white/20 text-white"
                />
              </div>

              <div className="space-y-2">
                <Label>Milestone Type</Label>
                <select
                  value={formData.milestone}
                  onChange={(e) => setFormData({ ...formData, milestone: e.target.value })}
                  className="w-full px-3 py-2 rounded-md bg-white/10 border border-white/20 text-white"
                >
                  <option value="">Select milestone...</option>
                  <option value="Work Anniversary">Work Anniversary</option>
                  <option value="Promotion">Promotion</option>
                  <option value="Birthday">Birthday</option>
                  <option value="Achievement">Achievement</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Input
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="10 Years in Finance"
                  className="bg-white/10 border-white/20 text-white"
                />
              </div>

              <div className="space-y-2">
                <Label>Date</Label>
                <Input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="bg-white/10 border-white/20 text-white"
                />
              </div>

              <FileUpload
                selectedFile={photoFile}
                onFileSelect={setPhotoFile}
                onClear={() => setPhotoFile(null)}
                accept={{
                  'image/*': ['.png', '.jpg', '.jpeg', '.gif']
                }}
                label="Employee Photo"
              />

              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={handleDialogClose} className="border-white/20">
                  Cancel
                </Button>
                <Button onClick={handleSubmit} className="bg-pink-600 hover:bg-pink-700">
                  {editingEmployee ? 'Update' : 'Add'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="bg-white/10 border-white/20">
        <CardHeader>
          <CardTitle className="text-white">All Employee Milestones</CardTitle>
          <CardDescription className="text-gray-400">
            {employees.length} total milestones
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-white/5">
                <TableHead className="text-gray-300">Name</TableHead>
                <TableHead className="text-gray-300">Milestone</TableHead>
                <TableHead className="text-gray-300">Description</TableHead>
                <TableHead className="text-gray-300">Date</TableHead>
                <TableHead className="text-gray-300 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {employees.map((employee) => (
                <TableRow key={employee.id} className="border-white/10 hover:bg-white/5">
                  <TableCell className="text-white">{employee.name}</TableCell>
                  <TableCell>
                    <span className="px-2 py-1 rounded text-xs bg-purple-500/20 text-purple-300">
                      {employee.milestone}
                    </span>
                  </TableCell>
                  <TableCell className="text-gray-400">{employee.description}</TableCell>
                  <TableCell className="text-gray-400">{employee.date}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-2 justify-end">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleEdit(employee)}
                        className="text-gray-400 hover:text-white"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleDelete(employee.id)}
                        className="text-red-400 hover:text-red-300"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
