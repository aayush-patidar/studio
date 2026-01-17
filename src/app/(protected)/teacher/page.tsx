import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, AlertCircle, Clock } from 'lucide-react';
import { StudentsTable } from './_components/students-table';
import { getStudentsWithReports } from '@/lib/data';
import type { Student } from '@/lib/types';

async function DashboardCards({ students }: { students: Student[] }) {
  const studentsToday = students.length; 
  const highRiskCount = students.filter(s => s.report && s.report.riskScore > 70).length;

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Students Today</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{studentsToday}</div>
          <p className="text-xs text-muted-foreground">Total students on the platform</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">High Risk</CardTitle>
          <AlertCircle className="h-4 w-4 text-destructive" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{highRiskCount}</div>
          <p className="text-xs text-muted-foreground">Students with high dyslexia risk</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Pending Sync</CardTitle>
          <Clock className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">0</div>
          <p className="text-xs text-muted-foreground">Mock data for pending sync</p>
        </CardContent>
      </Card>
    </div>
  );
}

export default async function TeacherDashboard() {
  const students = await getStudentsWithReports();

  return (
    <div className="container mx-auto py-10">
      <h1 className="mb-6 text-3xl font-bold font-headline">Teacher Dashboard</h1>
      <DashboardCards students={students} />
      <div className="mt-8">
        <h2 className="text-2xl font-bold mb-4 font-headline">My Students</h2>
        <StudentsTable students={students} />
      </div>
    </div>
  );
}
