'use client';

import { useMemo } from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, AlertCircle, Clock, Loader2 } from 'lucide-react';
import { StudentsTable } from './_components/students-table';
import type { Student, UserProfile, DyslexiaRiskReport } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';

function useStudentsWithReports() {
  const firestore = useFirestore();

  const usersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'users'), where('role', '==', 'Child'));
  }, [firestore]);
  const { data: studentProfiles, isLoading: isLoadingProfiles, error: profilesError } = useCollection<UserProfile>(usersQuery);

  const reportsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'reports');
  }, [firestore]);
  const { data: reports, isLoading: isLoadingReports, error: reportsError } = useCollection<DyslexiaRiskReport>(reportsQuery);
  
  const students = useMemo(() => {
    if (!studentProfiles) return null;
    
    const reportsMap = new Map<string, DyslexiaRiskReport>();
    if (reports) {
      // Sort reports by date to find the latest one for each student
      const sortedReports = [...reports].sort((a,b) => b.createdAt.toMillis() - a.createdAt.toMillis());
      for (const report of sortedReports) {
        if (!reportsMap.has(report.uid)) {
          reportsMap.set(report.uid, report);
        }
      }
    }
    
    return studentProfiles.map(profile => ({
      ...profile,
      role: 'Child',
      report: reportsMap.get(profile.uid)
    })) as Student[];

  }, [studentProfiles, reports]);

  return { students, isLoading: isLoadingProfiles || isLoadingReports, error: profilesError || reportsError };
}

function DashboardCards({ students }: { students: Student[] | null }) {
  const studentsToday = students?.length || 0; 
  const highRiskCount = students?.filter(s => s.report && s.report.riskScore > 70).length || 0;

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Students</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{studentsToday}</div>
          <p className="text-xs text-muted-foreground">Students on the platform</p>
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

export default function TeacherDashboard() {
  const { students, isLoading, error } = useStudentsWithReports();
  const { userProfile } = useAuth();
  
  if (userProfile?.role !== 'Teacher') {
    return (
      <div className="container mx-auto py-10 text-center">
        <p>You must be a teacher to view this page.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-10">
      <h1 className="mb-6 text-3xl font-bold font-headline">Teacher Dashboard</h1>
      <DashboardCards students={students} />
      <div className="mt-8">
        <h2 className="text-2xl font-bold mb-4 font-headline">My Students</h2>
        {isLoading && (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        )}
        {!isLoading && error && (
            <div className="text-red-500 text-center">
                <p>Error loading students: {error.message}</p>
            </div>
        )}
        {!isLoading && !error && <StudentsTable students={students || []} />}
      </div>
    </div>
  );
}
